<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\User;
use App\Services\GeoCatalogService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\View\View;

class SeoWebController extends Controller
{
    public function __construct(
        private GeoCatalogService $geoCatalog
    ) {}

    private function baseUrl(): string
    {
        $configured = rtrim((string) config('app.url', 'https://jualinn.my.id'), '/');
        if (str_starts_with($configured, 'https://') && !str_contains($configured, 'localhost')) {
            return $configured;
        }

        return 'https://jualinn.my.id';
    }

    private function defaultOgImage(): string
    {
        return $this->baseUrl() . '/images/logobaru.png';
    }

    /**
     * Halaman Beranda (/) dengan JSON-LD WebSite & Organization.
     */
    public function home(): View
    {
        $base = $this->baseUrl();
        $canonical = $base . '/';

        $seo = [
            'title' => 'Jualin (Jualinn) - Marketplace Mahasiswa & Jual Beli COD Kampus',
            'description' => 'Jualin (Jualinn) adalah marketplace mahasiswa Indonesia untuk jual beli kebutuhan kuliah, buku, alat lab, barang kos, dan jasa freelance. 0% komisi, COD aman di kampus & langsung chat WhatsApp.',
            'canonical' => $canonical,
            'robots' => 'index, follow',
            'ogType' => 'website',
            'ogImage' => $this->defaultOgImage(),
            'jsonLd' => [
                [
                    '@context' => 'https://schema.org',
                    '@type' => 'WebSite',
                    'name' => 'Jualin',
                    'alternateName' => ['Jualinn', 'Jualin Marketplace', 'Jualin Kampus'],
                    'url' => $canonical,
                    'potentialAction' => [
                        '@type' => 'SearchAction',
                        'target' => $base . '/?q={search_term_string}',
                        'query-input' => 'required name=search_term_string',
                    ],
                ],
                [
                    '@context' => 'https://schema.org',
                    '@type' => 'Organization',
                    'name' => 'Jualin',
                    'alternateName' => ['Jualinn', 'Jualin Marketplace'],
                    'url' => $canonical,
                    'logo' => $this->defaultOgImage(),
                ],
            ],
            'ssrHtml' => '<h1>Jualin (Jualinn) - Marketplace Mahasiswa &amp; Jual Beli COD Kampus</h1>'
                . '<p>Temukan buku referensi kuliah, alat lab, perlengkapan kos, hingga jasa freelance mahasiswa lintas kampus se-Indonesia dengan 0% komisi dan transaksi langsung via WhatsApp.</p>',
        ];

        return view('app', compact('seo'));
    }

    /**
     * Halaman Detail Produk (/produk/{slug}) dengan Schema Product & BreadcrumbList.
     */
    public function product(string $slug): View
    {
        $product = Product::with(['category', 'images', 'seller.profile.university'])
            ->where('slug', $slug)
            ->where('status', 'active')
            ->first();

        if (!$product) {
            return $this->home();
        }

        $base = $this->baseUrl();
        $locationName = $this->geoCatalog->resolveProductLocation($product);
        $conditionLabel = '';
        if ($product->listing_type === 'product' && $product->condition) {
            $conditionLabel = $product->condition === 'new' ? 'Baru' : 'Bekas';
        }

        $titleParts = array_filter([
            'Jual ' . $product->name,
            $conditionLabel,
            'di ' . $locationName . ' - Jualin',
        ]);
        $title = implode(' ', $titleParts);

        $formattedPrice = number_format((float) $product->price, 0, ',', '.');
        $description = "Beli {$product->name} harga Rp {$formattedPrice} di {$locationName}. Transaksi aman COD langsung ketemu & chat WhatsApp tanpa biaya admin di Jualin.";
        $canonical = "{$base}/produk/{$product->slug}";

        $imageUrl = $product->primary_image_url
            ? (str_starts_with($product->primary_image_url, 'http')
                ? $product->primary_image_url
                : $base . '/' . ltrim($product->primary_image_url, '/'))
            : $this->defaultOgImage();

        $isInStock = $product->listing_type === 'service' || (int) $product->stock > 0;
        $availability = $isInStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';

        $university = $product->seller?->profile?->university;
        $locationUrl = $university
            ? "{$base}/kampus/{$university->slug}"
            : "{$base}/area/" . Str::slug($locationName);

        $categoryName = $product->category?->name ?? 'Umum';
        $categoryUrl = $product->category
            ? "{$base}/?category_id={$product->category->id}"
            : "{$base}/";

        $productSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'Product',
            'name' => $product->name,
            'image' => [$imageUrl],
            'description' => Str::limit(strip_tags((string) $product->description), 300),
            'sku' => (string) $product->id,
            'offers' => [
                '@type' => 'Offer',
                'priceCurrency' => 'IDR',
                'price' => (float) $product->price,
                'availability' => $availability,
                'url' => $canonical,
                'areaServed' => [
                    '@type' => 'Place',
                    'name' => $locationName,
                ],
                'availableAtOrFrom' => [
                    '@type' => 'Place',
                    'name' => $locationName,
                ],
            ],
        ];

        $breadcrumbSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => [
                [
                    '@type' => 'ListItem',
                    'position' => 1,
                    'name' => 'Beranda',
                    'item' => "{$base}/",
                ],
                [
                    '@type' => 'ListItem',
                    'position' => 2,
                    'name' => $categoryName,
                    'item' => $categoryUrl,
                ],
                [
                    '@type' => 'ListItem',
                    'position' => 3,
                    'name' => $locationName,
                    'item' => $locationUrl,
                ],
                [
                    '@type' => 'ListItem',
                    'position' => 4,
                    'name' => $product->name,
                    'item' => $canonical,
                ],
            ],
        ];

        $escapedName = e($product->name);
        $escapedLoc = e($locationName);
        $escapedDesc = e(Str::limit(strip_tags((string) $product->description), 400));

        $seo = [
            'title' => $title,
            'description' => $description,
            'canonical' => $canonical,
            'robots' => 'index, follow',
            'ogType' => 'product',
            'ogImage' => $imageUrl,
            'jsonLd' => [$productSchema, $breadcrumbSchema],
            'ssrHtml' => "<article><h1>{$escapedName}</h1><p>Rp {$formattedPrice} - {$escapedLoc}</p>"
                . "<img src=\"" . e($imageUrl) . "\" alt=\"{$escapedName} dijual di {$escapedLoc} via Jualin\" />"
                . "<p>{$escapedDesc}</p></article>",
        ];

        return view('app', compact('seo'));
    }

    /**
     * Halaman GEO Programmatic Berbasis Kampus (/kampus/{slug}).
     */
    public function kampus(string $slug): View
    {
        $result = $this->geoCatalog->findCampusAndProducts($slug);
        if (!$result) {
            return $this->home();
        }

        $uni = $result['university'];
        $products = $result['products'];
        $base = $this->baseUrl();
        $canonical = "{$base}/kampus/{$uni->slug}";
        $locationLabel = $uni->name . ($uni->city ? " ({$uni->city})" : '');

        $seo = [
            'title' => "Jual Beli Barang & Kebutuhan Mahasiswa di {$uni->name} - Jualin",
            'description' => "Temukan buku kuliah, alat lab, perlengkapan kos, hingga jasa freelance mahasiswa di {$locationLabel}. Transaksi COD aman langsung di kampus & chat WhatsApp di Jualin.",
            'canonical' => $canonical,
            'robots' => 'index, follow',
            'ogType' => 'website',
            'ogImage' => $this->defaultOgImage(),
            'jsonLd' => [
                [
                    '@context' => 'https://schema.org',
                    '@type' => 'CollectionPage',
                    'name' => "Jual Beli Barang & Kebutuhan Mahasiswa di {$uni->name}",
                    'url' => $canonical,
                    'numberOfItems' => $products->count(),
                ],
                [
                    '@context' => 'https://schema.org',
                    '@type' => 'BreadcrumbList',
                    'itemListElement' => [
                        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Beranda', 'item' => "{$base}/"],
                        ['@type' => 'ListItem', 'position' => 2, 'name' => $uni->name, 'item' => $canonical],
                    ],
                ],
            ],
            'ssrHtml' => '<h1>' . e("Jual Beli Barang & Kebutuhan Mahasiswa di {$uni->name}") . '</h1>'
                . '<p>' . e("Jelajahi {$products->count()} listing kebutuhan kuliah, buku, barang kos, dan jasa mahasiswa di {$locationLabel} melalui Jualin (Jualinn).") . '</p>',
        ];

        return view('app', compact('seo'));
    }

    /**
     * Halaman GEO Programmatic Berbasis Kota / Area (/area/{slug}).
     */
    public function area(string $slug): View
    {
        $result = $this->geoCatalog->findAreaAndProducts($slug);
        if (!$result) {
            return $this->home();
        }

        $area = $result['area'];
        $products = $result['products'];
        $base = $this->baseUrl();
        $canonical = "{$base}/area/{$area['slug']}";

        $seo = [
            'title' => "Jual Beli Barang & Kebutuhan Mahasiswa di {$area['name']} - Jualin",
            'description' => "Cari barang preloved kuliah, buku, perlengkapan kos, dan jasa freelance mahasiswa di area {$area['name']}. 0% komisi & COD langsung via WhatsApp di Jualin.",
            'canonical' => $canonical,
            'robots' => 'index, follow',
            'ogType' => 'website',
            'ogImage' => $this->defaultOgImage(),
            'jsonLd' => [
                [
                    '@context' => 'https://schema.org',
                    '@type' => 'CollectionPage',
                    'name' => "Jual Beli Barang & Kebutuhan Mahasiswa di {$area['name']}",
                    'url' => $canonical,
                    'numberOfItems' => $products->count(),
                ],
                [
                    '@context' => 'https://schema.org',
                    '@type' => 'BreadcrumbList',
                    'itemListElement' => [
                        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Beranda', 'item' => "{$base}/"],
                        ['@type' => 'ListItem', 'position' => 2, 'name' => $area['name'], 'item' => $canonical],
                    ],
                ],
            ],
            'ssrHtml' => '<h1>' . e("Jual Beli Barang & Kebutuhan Mahasiswa di {$area['name']}") . '</h1>'
                . '<p>' . e("Jelajahi {$products->count()} penawaran mahasiswa terverifikasi di area {$area['name']} pada marketplace Jualin.") . '</p>',
        ];

        return view('app', compact('seo'));
    }

    /**
     * Halaman Etalase Toko Seller (/toko/{id}).
     */
    public function storefront(int $id): View
    {
        $seller = User::with('profile.university')->find($id);
        if (!$seller) {
            return $this->home();
        }

        $base = $this->baseUrl();
        $location = $seller->profile?->university?->name ?: ($seller->profile?->city ?: 'Kampus Indonesia');
        $canonical = "{$base}/toko/{$seller->id}";

        $seo = [
            'title' => "Etalase Toko {$seller->name} di {$location} - Jualin",
            'description' => "Lihat koleksi barang kuliah dan jasa dari {$seller->name} ({$location}) di marketplace mahasiswa Jualin. Chat WhatsApp & COD aman.",
            'canonical' => $canonical,
            'robots' => 'index, follow',
            'ogType' => 'profile',
            'ogImage' => $this->defaultOgImage(),
            'jsonLd' => [],
            'ssrHtml' => '<h1>' . e("Etalase Toko {$seller->name}") . '</h1>',
        ];

        return view('app', compact('seo'));
    }

    /**
     * Route statis & fallback SPA dengan kontrol index/noindex yang tepat.
     */
    public function fallback(Request $request): View
    {
        $path = '/' . ltrim($request->path(), '/');
        $base = $this->baseUrl();

        $publicMeta = [
            '/activation' => [
                'title' => 'Mulai Jualan Gratis (Paket Seller) - Jualin',
                'description' => 'Buka toko mahasiswa gratis di Jualin dengan kuota listing awal, 0% komisi penjualan, dan koneksi langsung ke WhatsApp pembeli.',
            ],
            '/panduan-cod' => [
                'title' => 'Panduan Aman COD Kampus - Jualin',
                'description' => 'Tips dan panduan transaksi Cash on Delivery (COD) yang aman untuk mahasiswa penjual dan pembeli di area kampus.',
            ],
            '/syarat-ketentuan' => [
                'title' => 'Syarat & Ketentuan Layanan - Jualin',
                'description' => 'Ketentuan penggunaan platform marketplace mahasiswa Jualin (Jualinn).',
            ],
            '/feedback' => [
                'title' => 'Feedback & Saran Anonim - Jualin',
                'description' => 'Kirimkan kritik, saran fitur, atau masukan untuk pengembangan marketplace mahasiswa Jualin.',
            ],
        ];

        if (isset($publicMeta[$path])) {
            $seo = [
                'title' => $publicMeta[$path]['title'],
                'description' => $publicMeta[$path]['description'],
                'canonical' => $base . $path,
                'robots' => 'index, follow',
                'ogType' => 'website',
                'ogImage' => $this->defaultOgImage(),
                'jsonLd' => [],
                'ssrHtml' => '<h1>' . e($publicMeta[$path]['title']) . '</h1><p>' . e($publicMeta[$path]['description']) . '</p>',
            ];

            return view('app', compact('seo'));
        }

        $privatePrefixes = ['/admin', '/seller', '/profile', '/history', '/verification', '/login', '/register', '/forgot-password', '/verify-otp'];
        $isPrivate = collect($privatePrefixes)->contains(fn ($prefix) => str_starts_with($path, $prefix));

        if ($isPrivate) {
            $seo = [
                'title' => 'Jualin - Platform Jual Beli Mahasiswa',
                'description' => 'Masuk atau kelola akun marketplace mahasiswa Jualin.',
                'canonical' => $base . $path,
                'robots' => 'noindex, nofollow',
                'ogType' => 'website',
                'ogImage' => $this->defaultOgImage(),
                'jsonLd' => [],
                'ssrHtml' => '',
            ];

            return view('app', compact('seo'));
        }

        return $this->home();
    }
}
