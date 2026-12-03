<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\SellerAccount;
use App\Models\User;
use App\Services\FileStorageService;
use App\Services\GeoCatalogService;
use App\Services\QuotaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    protected FileStorageService $fileService;

    public function __construct(FileStorageService $fileService)
    {
        $this->fileService = $fileService;
    }

    /**
     * Catalog & Search Engine Publik:
     * Full-text search judul & deskripsi, filter multi-universitas, filter kategori,
     * sorting (terbaru, harga terendah, harga tertinggi), pagination offset & caching.
     */
    public function publicIndex(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('q', ''));
        $categoryId = $request->query('category_id');
        $listingType = $request->query('listing_type'); // 'product', 'service', or 'all'
        $universityIds = $request->query('university_ids'); // comma-separated or array
        $condition = $request->query('condition'); // 'new', 'used'
        $sortBy = $request->query('sort', 'latest'); // 'latest', 'price_asc', 'price_desc'
        $page = (int) $request->query('page', 1);
        $perPage = min((int) $request->query('per_page', 12), 48);

        // Standarisasi array university_ids
        $parsedUniIds = [];
        if (!empty($universityIds)) {
            if (is_array($universityIds)) {
                $parsedUniIds = array_filter(array_map('intval', $universityIds));
            } else {
                $parsedUniIds = array_filter(array_map('intval', explode(',', (string) $universityIds)));
            }
            sort($parsedUniIds);
        }

        // Cache Key unik berdasarkan parameter query + versi cache katalog
        $cacheVersion = (int) Cache::get('catalog_cache_version', 1);
        $cacheKey = 'catalog_search_v' . $cacheVersion . '_' . md5(json_encode([
            'q' => $search,
            'cat' => $categoryId,
            'type' => $listingType,
            'unis' => $parsedUniIds,
            'cond' => $condition,
            'sort' => $sortBy,
            'page' => $page,
            'per_page' => $perPage,
        ]));

        // Caching 120 detik (2 menit)
        $result = Cache::remember($cacheKey, 120, function () use (
            $search,
            $categoryId,
            $listingType,
            $parsedUniIds,
            $condition,
            $sortBy,
            $perPage
        ) {
            $query = Product::with([
                'category',
                'images',
                'seller' => function ($q) {
                    $q->select('id', 'name')->with(['profile.university', 'sellerAccount']);
                },
            ])->withBoostStatus()->where('status', 'active');

            // 1. Full-text / Search term (nama, deskripsi, lokasi)
            if (!empty($search)) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                });
            }

            // 2. Filter Kategori
            if (!empty($categoryId)) {
                $query->where('category_id', $categoryId);
            }

            // 3. Filter Tipe Listing (product / service)
            if (!empty($listingType) && in_array($listingType, ['product', 'service'])) {
                $query->where('listing_type', $listingType);
            }

            // 4. Filter Kondisi Barang (new / used)
            if (!empty($condition) && in_array($condition, ['new', 'used'])) {
                $query->where('condition', $condition);
            }

            // 5. Filter Multi-Universitas (melalui relasi profil penjual)
            if (!empty($parsedUniIds)) {
                $query->whereHas('seller.profile', function ($q) use ($parsedUniIds) {
                    $q->whereIn('university_id', $parsedUniIds);
                });
            }

            // 6. Sorting (Prioritaskan produk Boost aktif terlebih dahulu)
            $query->orderByDesc('is_boosted');

            switch ($sortBy) {
                case 'price_asc':
                    $query->orderBy('price', 'asc');
                    break;
                case 'price_desc':
                    $query->orderBy('price', 'desc');
                    break;
                case 'latest':
                default:
                    $query->latest('published_at')->latest('id');
                    break;
            }

            return $query->paginate($perPage)->toArray();
        });

        return response()->json($result);
    }

    /**
     * Dapatkan daftar kategori aktif
     */
    public function getCategories(Request $request): JsonResponse
    {
        $type = $request->query('listing_type');
        $query = Category::where('status', 'active');

        if ($type && in_array($type, ['product', 'service'])) {
            $query->whereIn('listing_type', [$type, 'both']);
        }

        return response()->json([
            'categories' => $query->orderBy('name')->get(),
        ]);
    }

    /**
     * Dapatkan daftar produk milik seller yang sedang login
     */
    public function getSellerProducts(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $search = trim((string) $request->query('q', ''));
        $status = $request->query('status');
        $perPage = min((int) $request->query('per_page', 15), 100);

        $query = Product::with(['category', 'images'])
            ->withBoostStatus()
            ->where('seller_id', $user->id);

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($status === 'boosted') {
            $query->whereHas('boosts', function ($q) {
                $q->where('status', 'active')->where('ends_at', '>', now());
            });
        } elseif ($status && in_array($status, ['active', 'draft', 'sold', 'suspended'])) {
            $query->where('status', $status);
        }

        $products = $query->latest()->paginate($perPage);

        return response()->json($products);
    }

    /**
     * Catat tayangan detail produk (Views)
     */
    public function trackView(int $id): JsonResponse
    {
        $updated = Product::where('id', $id)->increment('views_count');
        if (!$updated) {
            return response()->json(['message' => 'Produk tidak ditemukan.'], 404);
        }

        return response()->json(['status' => 'ok']);
    }

    /**
     * Catat klik tombol Chat WhatsApp
     */
    public function trackWaClick(int $id): JsonResponse
    {
        $updated = Product::where('id', $id)->increment('wa_clicks_count');
        if (!$updated) {
            return response()->json(['message' => 'Produk tidak ditemukan.'], 404);
        }

        return response()->json(['status' => 'ok']);
    }

    /**
     * Halaman Etalase Toko Publik Seller
     */
    public function getSellerStorefront(int $sellerId): JsonResponse
    {
        $seller = User::with(['profile.university', 'sellerAccount'])
            ->select('id', 'name', 'email_verified_at')
            ->findOrFail($sellerId);

        $products = Product::with(['category', 'images'])
            ->withBoostStatus()
            ->where('seller_id', $seller->id)
            ->where('status', 'active')
            ->orderByDesc('is_boosted')
            ->latest('published_at')
            ->latest('id')
            ->get();

        return response()->json([
            'seller' => [
                'id' => $seller->id,
                'name' => $seller->name,
                'is_verified' => (bool) $seller->email_verified_at,
                'city' => $seller->profile?->city,
                'bio' => $seller->profile?->bio,
                'whatsapp_number' => $seller->profile?->whatsapp_number,
                'university' => $seller->profile?->university?->name,
            ],
            'products' => $products,
        ]);
    }

    /**
     * Detail produk publik berdasarkan slug (untuk halaman /produk/{slug})
     */
    public function showBySlug(string $slug): JsonResponse
    {
        $product = Product::with([
            'category',
            'images',
            'seller' => fn ($q) => $q->select('id', 'name', 'email_verified_at')->with(['profile.university', 'sellerAccount']),
        ])
            ->withBoostStatus()
            ->where('slug', $slug)
            ->where('status', 'active')
            ->firstOrFail();

        return response()->json([
            'product' => $product,
        ]);
    }

    /**
     * Daftar kampus & area terpopuler untuk internal linking GEO SEO
     */
    public function geoPopular(GeoCatalogService $geoCatalog): JsonResponse
    {
        return response()->json([
            'campuses' => $geoCatalog->getPopularCampuses(8),
            'areas' => $geoCatalog->getPopularAreas(8),
        ]);
    }

    /**
     * Data programmatic GEO page berdasarkan kampus
     */
    public function geoKampus(string $slug, GeoCatalogService $geoCatalog): JsonResponse
    {
        $result = $geoCatalog->findCampusAndProducts($slug);
        if (!$result) {
            return response()->json(['message' => 'Kampus tidak ditemukan.'], 404);
        }

        return response()->json([
            'type' => 'kampus',
            'location' => $result['university'],
            'products' => $result['products'],
        ]);
    }

    /**
     * Data programmatic GEO page berdasarkan area / kota
     */
    public function geoArea(string $slug, GeoCatalogService $geoCatalog): JsonResponse
    {
        $result = $geoCatalog->findAreaAndProducts($slug);
        if (!$result) {
            return response()->json(['message' => 'Area tidak ditemukan.'], 404);
        }

        return response()->json([
            'type' => 'area',
            'location' => $result['area'],
            'products' => $result['products'],
        ]);
    }

    /**
     * Simpan produk / jasa baru (Maksimal 5 foto)
     */
    public function store(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $profile = $user->profile;

        if (
            !$profile ||
            empty(trim((string) ($profile->whatsapp_number ?? ''))) ||
            empty(trim((string) ($profile->city ?? '')))
        ) {
            return response()->json([
                'message' => 'Lengkapi Nomor WhatsApp dan Lokasi Kampus/Kota di Pengaturan Profil Seller terlebih dahulu sebelum mengunggah produk.',
            ], 422);
        }

        $validated = $request->validate([
            'category_id' => ['required'],
            'listing_type' => ['required', 'in:product,service'],
            'name' => ['required', 'string', 'max:200'],
            'description' => ['required', 'string', 'min:10'],
            'price' => ['required', 'numeric', 'min:0'],
            // Khusus barang
            'condition' => ['nullable', 'required_if:listing_type,product', 'in:new,used'],
            'stock' => ['nullable', 'required_if:listing_type,product', 'integer', 'min:0'],
            // Khusus jasa
            'pricing_type' => ['nullable', 'required_if:listing_type,service', 'in:fixed,starting_from,negotiable'],
            'service_duration' => ['nullable', 'string', 'max:100'],
            'service_area' => ['nullable', 'string', 'max:150'],
            'location' => ['nullable', 'string', 'max:150'],
            'status' => ['nullable', 'in:active,draft'],
            // Foto produk (hingga 5 foto)
            'images' => ['nullable', 'array', 'max:5'],
            'images.*' => ['file', 'mimes:jpeg,png,jpg,webp', 'max:5120'], // Max 5MB per foto
            'primary_image_index' => ['nullable', 'integer', 'min:0', 'max:4'],
        ], [
            'name.required' => 'Nama produk atau jasa wajib diisi.',
            'category_id.required' => 'Pilih kategori yang sesuai.',
            'description.required' => 'Deskripsi produk wajib dicantumkan.',
            'price.required' => 'Harga atau tarif wajib diisi.',
            'images.max' => 'Maksimal 5 foto per produk/jasa.',
        ]);

        $targetStatus = $validated['status'] ?? 'active';
        if ($targetStatus === 'active') {
            $seller = SellerAccount::where('user_id', $user->id)->first();
            if (!$seller || !app(QuotaService::class)->canPublish($seller)) {
                return response()->json([
                    'message' => 'Kuota listing aktif Anda sudah penuh. Arsipkan/tandai terjual produk lama atau upgrade paket kapasitas.',
                ], 422);
            }
        }

        if (is_numeric($validated['category_id'])) {
            $category = Category::findOrFail((int) $validated['category_id']);
            $resolvedCategoryId = $category->id;
        } else {
            $cleanCategoryName = trim((string) $validated['category_id']);
            $category = Category::firstOrCreate(
                ['slug' => Str::slug($cleanCategoryName)],
                [
                    'name' => $cleanCategoryName,
                    'listing_type' => $validated['listing_type'],
                    'status' => 'active',
                ]
            );
            $resolvedCategoryId = $category->id;
        }

        $validated['category_id'] = $resolvedCategoryId;

        return DB::transaction(function () use ($validated, $request, $user) {
            $baseSlug = Str::slug($validated['name']);
            $slug = $baseSlug . '-' . Str::lower(Str::random(6));

            $product = Product::create([
                'seller_id' => $user->id,
                'category_id' => $validated['category_id'],
                'listing_type' => $validated['listing_type'],
                'name' => $validated['name'],
                'slug' => $slug,
                'description' => $validated['description'],
                'price' => $validated['price'],
                'condition' => $validated['condition'] ?? null,
                'stock' => $validated['stock'] ?? 1,
                'pricing_type' => $validated['pricing_type'] ?? null,
                'service_duration' => $validated['service_duration'] ?? null,
                'service_area' => $validated['service_area'] ?? null,
                'location' => $validated['location'] ?? ($user->profile->city ?? null),
                'status' => $validated['status'] ?? 'active',
                'published_at' => now(),
            ]);

            // Simpan foto produk (jika ada)
            if ($request->hasFile('images')) {
                $files = $request->file('images');
                $primaryIndex = (int) $request->input('primary_image_index', 0);

                foreach ($files as $index => $uploadedFile) {
                    $path = $this->fileService->uploadProductImage($uploadedFile);

                    ProductImage::create([
                        'product_id' => $product->id,
                        'image_path' => $path,
                        'is_primary' => ($index === $primaryIndex),
                        'sort_order' => $index,
                    ]);
                }
            }

            // Invalidate cache katalog secara terisolasi tanpa menghapus cache global
            $this->bumpCatalogCacheVersion();

            return response()->json([
                'message' => 'Produk / jasa berhasil diterbitkan ke katalog!',
                'product' => $product->load(['category', 'images']),
            ], 201);
        });
    }

    public static function bumpCatalogCacheVersion(): void
    {
        $current = (int) Cache::get('catalog_cache_version', 1);
        Cache::forever('catalog_cache_version', $current + 1);
    }

    /**
     * Dapatkan detail produk tertentu
     */
    public function show(int $id): JsonResponse
    {
        $product = Product::with(['category', 'images', 'seller.profile.university'])->findOrFail($id);

        return response()->json([
            'product' => $product,
        ]);
    }

    /**
     * Perbarui data produk / jasa
     */
    public function update(Request $request, int $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $product = Product::where('seller_id', $user->id)->findOrFail($id);

        $validated = $request->validate([
            'category_id' => ['sometimes', 'required', 'exists:categories,id'],
            'name' => ['sometimes', 'required', 'string', 'max:200'],
            'description' => ['sometimes', 'required', 'string', 'min:10'],
            'price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'condition' => ['nullable', 'in:new,used'],
            'stock' => ['nullable', 'integer', 'min:0'],
            'pricing_type' => ['nullable', 'in:fixed,starting_from,negotiable'],
            'service_duration' => ['nullable', 'string', 'max:100'],
            'service_area' => ['nullable', 'string', 'max:150'],
            'location' => ['nullable', 'string', 'max:150'],
            'status' => ['nullable', 'in:active,draft,sold'],
            'delete_image_ids' => ['nullable', 'array'],
            'delete_image_ids.*' => ['integer'],
            'primary_image_id' => ['nullable', 'integer'],
            'images' => ['nullable', 'array', 'max:5'],
            'images.*' => ['file', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
        ]);

        if (isset($validated['status']) && $validated['status'] === 'active' && $product->status !== 'active') {
            $seller = SellerAccount::where('user_id', $user->id)->first();
            if (!$seller || !app(QuotaService::class)->canPublish($seller)) {
                return response()->json([
                    'message' => 'Kuota listing aktif Anda sudah penuh untuk mengaktifkan kembali produk ini.',
                ], 422);
            }
        }

        $productFields = collect($validated)->except(['delete_image_ids', 'primary_image_id', 'images'])->toArray();
        $product->update($productFields);

        if (!empty($validated['delete_image_ids'])) {
            $toDelete = ProductImage::where('product_id', $product->id)
                ->whereIn('id', $validated['delete_image_ids'])
                ->get();
            foreach ($toDelete as $img) {
                $this->fileService->deleteFile($img->image_path);
                $img->delete();
            }
        }

        if ($request->hasFile('images')) {
            $existingCount = ProductImage::where('product_id', $product->id)->count();
            $files = array_slice($request->file('images'), 0, max(0, 5 - $existingCount));
            foreach ($files as $idx => $uploadedFile) {
                $path = $this->fileService->uploadProductImage($uploadedFile);
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $path,
                    'is_primary' => ($existingCount === 0 && $idx === 0),
                    'sort_order' => $existingCount + $idx,
                ]);
            }
        }

        if (!empty($validated['primary_image_id'])) {
            ProductImage::where('product_id', $product->id)->update(['is_primary' => false]);
            ProductImage::where('product_id', $product->id)
                ->where('id', $validated['primary_image_id'])
                ->update(['is_primary' => true]);
        }

        $this->bumpCatalogCacheVersion();

        return response()->json([
            'message' => 'Informasi produk berhasil diperbarui.',
            'product' => $product->load(['category', 'images']),
        ]);
    }

    /**
     * Hapus produk (Soft Delete)
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $product = Product::where('seller_id', $user->id)->findOrFail($id);
        $product->delete();
        $this->bumpCatalogCacheVersion();

        return response()->json([
            'message' => 'Produk berhasil dihapus dari etalase Anda.',
        ]);
    }

    /**
     * Laporkan iklan produk/jasa yang melanggar (User Reporting)
     */
    public function reportProduct(Request $request, int $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $product = Product::findOrFail($id);

        if ($product->seller_id === $user->id) {
            return response()->json([
                'message' => 'Anda tidak dapat melaporkan produk Anda sendiri.',
            ], 400);
        }

        $validated = $request->validate([
            'report_category' => ['required', 'string', 'in:fraud_scam,prohibited_item,academic_dishonesty,fake_price_spam,inappropriate_content,other'],
            'description' => ['required', 'string', 'min:10', 'max:1000'],
        ], [
            'report_category.required' => 'Pilih kategori pelanggaran yang sesuai.',
            'report_category.in' => 'Kategori pelanggaran tidak valid.',
            'description.required' => 'Uraikan alasan atau bukti pelanggaran iklan.',
            'description.min' => 'Deskripsi laporan minimal 10 karakter.',
        ]);

        // Cegah spam laporan pending ganda dari user yang sama untuk produk yang sama
        $existing = \App\Models\Report::where('reporter_id', $user->id)
            ->where('target_type', 'Product')
            ->where('target_id', $product->id)
            ->where('status', 'pending')
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'Anda sudah mengajukan laporan untuk iklan ini. Laporan Anda sedang dalam antrean peninjauan admin.',
            ], 422);
        }

        $report = \App\Models\Report::create([
            'reporter_id' => $user->id,
            'target_type' => 'Product',
            'target_id' => $product->id,
            'report_category' => $validated['report_category'],
            'description' => $validated['description'],
            'status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Terima kasih, laporan Anda telah diterima dan akan segera ditinjau oleh tim Superadmin Jualin.',
            'report' => $report,
        ], 201);
    }
}
