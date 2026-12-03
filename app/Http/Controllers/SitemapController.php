<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\GeoCatalogService;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class SitemapController extends Controller
{
    public function __construct(
        private GeoCatalogService $geoCatalog
    ) {}

    public function index(): Response
    {
        $configured = rtrim((string) config('app.url', 'https://jualinn.my.id'), '/');
        $base = (str_starts_with($configured, 'https://') && !str_contains($configured, 'localhost'))
            ? $configured
            : 'https://jualinn.my.id';

        $version = (int) Cache::get('catalog_cache_version', 1);

        $xml = Cache::remember("sitemap_xml_v{$version}", 900, function () use ($base) {
            $lines = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ];

            $appendUrl = function (string $loc, string $priority, ?string $lastmod = null, string $changefreq = 'daily') use (&$lines) {
                $lines[] = '  <url>';
                $lines[] = '    <loc>' . htmlspecialchars($loc, ENT_XML1, 'UTF-8') . '</loc>';
                if ($lastmod) {
                    $lines[] = '    <lastmod>' . $lastmod . '</lastmod>';
                }
                $lines[] = '    <changefreq>' . $changefreq . '</changefreq>';
                $lines[] = '    <priority>' . $priority . '</priority>';
                $lines[] = '  </url>';
            };

            // Halaman utama & halaman publik statis
            $appendUrl("{$base}/", '1.0', now()->toAtomString(), 'daily');
            $appendUrl("{$base}/activation", '0.8', null, 'weekly');
            $appendUrl("{$base}/panduan-cod", '0.8', null, 'monthly');
            $appendUrl("{$base}/syarat-ketentuan", '0.5', null, 'monthly');
            $appendUrl("{$base}/feedback", '0.5', null, 'monthly');

            // Halaman GEO Kampus aktif
            foreach ($this->geoCatalog->getPopularCampuses(100) as $campus) {
                $appendUrl("{$base}/kampus/{$campus['slug']}", '0.8', null, 'daily');
            }

            // Halaman GEO Kota / Area aktif
            foreach ($this->geoCatalog->getPopularAreas(100) as $area) {
                $appendUrl("{$base}/area/{$area['slug']}", '0.8', null, 'daily');
            }

            // Etalase toko seller aktif
            foreach ($this->geoCatalog->getActiveSellerIds() as $sellerId) {
                $appendUrl("{$base}/toko/{$sellerId}", '0.6', null, 'weekly');
            }

            // Seluruh produk aktif beserta lastmod
            Product::query()
                ->where('status', 'active')
                ->whereNotNull('slug')
                ->orderByDesc('updated_at')
                ->select(['slug', 'updated_at'])
                ->chunk(500, function ($products) use ($base, $appendUrl) {
                    foreach ($products as $product) {
                        $lastmod = $product->updated_at ? $product->updated_at->toAtomString() : null;
                        $appendUrl("{$base}/produk/{$product->slug}", '0.8', $lastmod, 'daily');
                    }
                });

            $lines[] = '</urlset>';

            return implode("\n", $lines);
        });

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
            'Cache-Control' => 'public, max-age=900',
        ]);
    }
}
