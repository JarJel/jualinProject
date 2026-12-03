<?php

namespace App\Services;

use App\Models\Product;
use App\Models\University;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GeoCatalogService
{
    /**
     * Resolve label lokasi/kampus yang paling informatif untuk sebuah produk.
     */
    public function resolveProductLocation(Product $product): string
    {
        $uniName = trim((string) ($product->seller?->profile?->university?->name ?? ''));
        if ($uniName !== '') {
            return $uniName;
        }

        $city = trim((string) ($product->seller?->profile?->city ?? ''));
        if ($city !== '') {
            return $city;
        }

        $location = trim((string) ($product->location ?? ''));
        return $location !== '' ? $location : 'Kampus Indonesia';
    }

    /**
     * Ambil daftar kampus aktif beserta jumlah produk aktif untuk programmatic GEO & internal linking.
     */
    public function getPopularCampuses(int $limit = 12): array
    {
        $version = (int) Cache::get('catalog_cache_version', 1);

        return Cache::remember("geo_popular_campuses_v{$version}_{$limit}", 300, function () use ($limit) {
            $countsByUni = Product::query()
                ->join('user_profiles', 'products.seller_id', '=', 'user_profiles.user_id')
                ->where('products.status', 'active')
                ->whereNull('products.deleted_at')
                ->whereNotNull('user_profiles.university_id')
                ->select('user_profiles.university_id', DB::raw('COUNT(products.id) as products_count'))
                ->groupBy('user_profiles.university_id')
                ->pluck('products_count', 'university_id');

            return University::query()
                ->where('status', 'active')
                ->whereIn('id', $countsByUni->keys()->all() ?: [0])
                ->get(['id', 'name', 'slug', 'city', 'province'])
                ->map(function (University $uni) use ($countsByUni) {
                    return [
                        'id' => $uni->id,
                        'name' => $uni->name,
                        'slug' => $uni->slug,
                        'city' => $uni->city,
                        'products_count' => (int) ($countsByUni[$uni->id] ?? 0),
                    ];
                })
                ->sortByDesc('products_count')
                ->take($limit)
                ->values()
                ->all();
        });
    }

    /**
     * Ambil daftar kota/area aktif yang memiliki produk aktif.
     */
    public function getPopularAreas(int $limit = 12): array
    {
        $version = (int) Cache::get('catalog_cache_version', 1);

        return Cache::remember("geo_popular_areas_v{$version}_{$limit}", 300, function () use ($limit) {
            $citiesFromProfiles = Product::query()
                ->join('user_profiles', 'products.seller_id', '=', 'user_profiles.user_id')
                ->where('products.status', 'active')
                ->whereNull('products.deleted_at')
                ->whereNotNull('user_profiles.city')
                ->where('user_profiles.city', '!=', '')
                ->select('user_profiles.city as area_name', DB::raw('COUNT(products.id) as total'))
                ->groupBy('user_profiles.city')
                ->get();

            $citiesFromProducts = Product::query()
                ->where('status', 'active')
                ->whereNotNull('location')
                ->where('location', '!=', '')
                ->select('location as area_name', DB::raw('COUNT(id) as total'))
                ->groupBy('location')
                ->get();

            $merged = [];
            foreach ($citiesFromProfiles->concat($citiesFromProducts) as $row) {
                $label = trim((string) $row->area_name);
                if ($label === '') {
                    continue;
                }
                $slug = Str::slug($label);
                if ($slug === '') {
                    continue;
                }
                if (!isset($merged[$slug])) {
                    $merged[$slug] = [
                        'name' => $label,
                        'slug' => $slug,
                        'products_count' => 0,
                    ];
                }
                $merged[$slug]['products_count'] += (int) $row->total;
            }

            return collect($merged)
                ->sortByDesc('products_count')
                ->take($limit)
                ->values()
                ->all();
        });
    }

    /**
     * Ambil data kampus & daftar produk aktifnya berdasarkan slug.
     */
    public function findCampusAndProducts(string $slug): ?array
    {
        $university = University::where('slug', $slug)
            ->where('status', 'active')
            ->first();

        if (!$university) {
            return null;
        }

        $products = Product::with([
            'category',
            'images',
            'seller' => fn ($q) => $q->select('id', 'name')->with(['profile.university', 'sellerAccount']),
        ])
            ->withBoostStatus()
            ->where('status', 'active')
            ->whereHas('seller.profile', fn ($q) => $q->where('university_id', $university->id))
            ->orderByDesc('is_boosted')
            ->latest('published_at')
            ->latest('id')
            ->limit(48)
            ->get();

        return [
            'university' => $university,
            'products' => $products,
        ];
    }

    /**
     * Ambil data area/kota & daftar produk aktifnya berdasarkan slug.
     */
    public function findAreaAndProducts(string $slug): ?array
    {
        $areas = $this->getPopularAreas(100);
        $matched = collect($areas)->firstWhere('slug', $slug);

        $areaName = $matched['name'] ?? null;
        if (!$areaName) {
            $uniCity = University::where('status', 'active')
                ->whereNotNull('city')
                ->get(['city'])
                ->first(fn ($u) => Str::slug((string) $u->city) === $slug);
            $areaName = $uniCity?->city;
        }

        if (!$areaName) {
            return null;
        }

        $likePattern = '%' . $areaName . '%';

        /** @var Collection<int, Product> $products */
        $products = Product::with([
            'category',
            'images',
            'seller' => fn ($q) => $q->select('id', 'name')->with(['profile.university', 'sellerAccount']),
        ])
            ->withBoostStatus()
            ->where('status', 'active')
            ->where(function ($q) use ($likePattern) {
                $q->where('location', 'like', $likePattern)
                    ->orWhereHas('seller.profile', fn ($pq) => $pq->where('city', 'like', $likePattern))
                    ->orWhereHas('seller.profile.university', fn ($uq) => $uq->where('city', 'like', $likePattern));
            })
            ->orderByDesc('is_boosted')
            ->latest('published_at')
            ->latest('id')
            ->limit(48)
            ->get();

        return [
            'area' => [
                'name' => $areaName,
                'slug' => $slug,
            ],
            'products' => $products,
        ];
    }

    /**
     * Daftar ID seller aktif untuk sitemap.
     */
    public function getActiveSellerIds(): array
    {
        return User::query()
            ->where('status', 'active')
            ->whereHas('products', fn ($q) => $q->where('status', 'active'))
            ->pluck('id')
            ->all();
    }
}
