<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\University;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SeoOptimizationTest extends TestCase
{
    use RefreshDatabase;

    private function seedSampleProduct(): array
    {
        $uni = University::create([
            'name' => 'Institut Teknologi Bandung',
            'slug' => 'institut-teknologi-bandung',
            'email_domains' => ['itb.ac.id'],
            'city' => 'Bandung',
            'province' => 'Jawa Barat',
            'status' => 'active',
        ]);

        $seller = User::create([
            'name' => 'Penjual ITB',
            'email' => 'penjual@itb.ac.id',
            'password' => Hash::make('Password123!'),
            'email_type' => 'campus',
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        $role = Role::firstOrCreate(['name' => 'seller'], ['description' => 'Seller']);
        $seller->roles()->attach($role->id);

        UserProfile::create([
            'user_id' => $seller->id,
            'university_id' => $uni->id,
            'city' => 'Bandung',
            'whatsapp_number' => '081234567890',
        ]);

        $category = Category::create([
            'name' => 'Buku Kuliah',
            'slug' => 'buku-kuliah',
            'listing_type' => 'product',
            'status' => 'active',
        ]);

        $product = Product::create([
            'seller_id' => $seller->id,
            'category_id' => $category->id,
            'listing_type' => 'product',
            'name' => 'Buku Kalkulus Purcell',
            'slug' => 'buku-kalkulus-purcell',
            'description' => 'Buku kalkulus edisi terbaru masih mulus siap COD di kampus.',
            'price' => 75000,
            'condition' => 'used',
            'stock' => 2,
            'location' => 'Bandung',
            'status' => 'active',
            'published_at' => now(),
        ]);

        return compact('uni', 'seller', 'category', 'product');
    }

    public function test_home_renders_ssr_brand_metadata_and_website_schema(): void
    {
        $res = $this->get('/');

        $res->assertStatus(200)
            ->assertSee('Jualin (Jualinn) - Marketplace Mahasiswa &amp; Jual Beli COD Kampus', false)
            ->assertSee('rel="canonical" href="https://jualinn.my.id/"', false)
            ->assertSee('"@type":"WebSite"', false)
            ->assertSee('"Jualinn"', false)
            ->assertSee('"@type":"SearchAction"', false)
            ->assertSee('"@type":"Organization"', false);
    }

    public function test_product_page_renders_ssr_product_and_breadcrumb_schema(): void
    {
        $data = $this->seedSampleProduct();
        $product = $data['product'];

        $res = $this->get("/produk/{$product->slug}");

        $res->assertStatus(200)
            ->assertSee('Jual Buku Kalkulus Purcell Bekas di Institut Teknologi Bandung - Jualin', false)
            ->assertSee('Rp 75.000 di Institut Teknologi Bandung', false)
            ->assertSee("rel=\"canonical\" href=\"https://jualinn.my.id/produk/{$product->slug}\"", false)
            ->assertSee('"@type":"Product"', false)
            ->assertSee('"@type":"BreadcrumbList"', false)
            ->assertSee('https://schema.org/InStock', false);

        $this->getJson("/api/products/by-slug/{$product->slug}")
            ->assertStatus(200)
            ->assertJsonPath('product.slug', $product->slug);
    }

    public function test_geo_kampus_and_area_pages_render_and_serve_products(): void
    {
        $data = $this->seedSampleProduct();
        $uni = $data['uni'];

        $this->get("/kampus/{$uni->slug}")
            ->assertStatus(200)
            ->assertSee("Jual Beli Barang &amp; Kebutuhan Mahasiswa di {$uni->name} - Jualin", false);

        $this->get('/area/bandung')
            ->assertStatus(200)
            ->assertSee('Jual Beli Barang &amp; Kebutuhan Mahasiswa di Bandung - Jualin', false);

        $this->getJson("/api/geo/kampus/{$uni->slug}")
            ->assertStatus(200)
            ->assertJsonCount(1, 'products');

        $this->getJson('/api/geo/area/bandung')
            ->assertStatus(200)
            ->assertJsonCount(1, 'products');

        $this->getJson('/api/geo/popular')
            ->assertStatus(200)
            ->assertJsonCount(1, 'campuses')
            ->assertJsonCount(1, 'areas');
    }

    public function test_dynamic_sitemap_xml_contains_static_geo_and_active_products(): void
    {
        $data = $this->seedSampleProduct();
        $product = $data['product'];
        $uni = $data['uni'];

        $res = $this->get('/sitemap.xml');

        $res->assertStatus(200)
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('https://jualinn.my.id/', false)
            ->assertSee("https://jualinn.my.id/kampus/{$uni->slug}", false)
            ->assertSee('https://jualinn.my.id/area/bandung', false)
            ->assertSee("https://jualinn.my.id/produk/{$product->slug}", false);
    }
}
