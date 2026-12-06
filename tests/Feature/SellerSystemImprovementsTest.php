<?php

namespace Tests\Feature;

use App\Models\BoostPackage;
use App\Models\Category;
use App\Models\EmailVerificationOtp;
use App\Models\Product;
use App\Models\Role;
use App\Models\SellerAccount;
use App\Models\User;
use App\Models\UserProfile;
use App\Services\BoostService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SellerSystemImprovementsTest extends TestCase
{
    use RefreshDatabase;

    private function createVerifiedSeller(): User
    {
        $user = User::create([
            'name' => 'Seller Test',
            'email' => 'seller_test@kampus.ac.id',
            'password' => Hash::make('Password123!'),
            'email_type' => 'campus',
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        $role = Role::firstOrCreate(['name' => 'seller'], ['description' => 'Seller']);
        $user->roles()->attach($role->id);

        UserProfile::create([
            'user_id' => $user->id,
            'whatsapp_number' => '081234567890',
            'city' => 'Bandung',
        ]);

        SellerAccount::create([
            'user_id' => $user->id,
            'status' => 'active',
            'listing_quota' => 10,
            'activated_at' => now(),
        ]);

        return $user;
    }

    public function test_public_catalog_prioritizes_boosted_products_and_tracks_clicks(): void
    {
        $seller = $this->createVerifiedSeller();
        $category = Category::create([
            'name' => 'Elektronik',
            'slug' => 'elektronik',
            'listing_type' => 'product',
            'status' => 'active',
        ]);

        $regular = Product::create([
            'seller_id' => $seller->id,
            'category_id' => $category->id,
            'listing_type' => 'product',
            'name' => 'Produk Biasa',
            'slug' => 'produk-biasa',
            'description' => 'Deskripsi produk biasa yang cukup panjang.',
            'price' => 50000,
            'condition' => 'used',
            'stock' => 1,
            'status' => 'active',
            'is_boosted' => false,
            'published_at' => now(),
        ]);

        $boosted = Product::create([
            'seller_id' => $seller->id,
            'category_id' => $category->id,
            'listing_type' => 'product',
            'name' => 'Produk Boosted',
            'slug' => 'produk-boosted',
            'description' => 'Deskripsi produk boosted yang cukup panjang.',
            'price' => 100000,
            'condition' => 'new',
            'stock' => 2,
            'status' => 'active',
            'published_at' => now()->subDay(),
        ]);

        $package = BoostPackage::create([
            'name' => 'Paket 1 Boost',
            'slug' => 'paket-1-boost',
            'price' => 5000,
            'quantity' => 1,
            'duration_days' => 7,
            'is_active' => true,
        ]);

        $boostService = app(BoostService::class);
        $boostService->grantBoost($seller->sellerAccount, $package);
        $boostService->activateBoostForProduct($seller->sellerAccount, $boosted);

        $res = $this->getJson('/api/products');
        $res->assertStatus(200);
        $this->assertEquals($boosted->id, $res->json('data.0.id'));
        $this->assertTrue((bool) $res->json('data.0.is_boosted'));
        $this->assertEquals($regular->id, $res->json('data.1.id'));
        $this->assertFalse((bool) $res->json('data.1.is_boosted'));

        // Filter seller boosted listings
        $this->actingAs($seller)
            ->getJson('/api/seller/products?status=boosted')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $boosted->id);

        // Track view & WA click
        $this->postJson("/api/products/{$regular->id}/track-view")->assertStatus(200);
        $this->postJson("/api/products/{$regular->id}/track-wa-click")->assertStatus(200);

        $regular->refresh();
        $this->assertEquals(1, $regular->views_count);
        $this->assertEquals(1, $regular->wa_clicks_count);

        // Storefront endpoint
        $storeRes = $this->getJson("/api/sellers/{$seller->id}/storefront");
        $storeRes->assertStatus(200)
            ->assertJsonPath('seller.name', 'Seller Test')
            ->assertJsonCount(2, 'products');
    }

    public function test_seller_can_toggle_draft_status_and_edit_product(): void
    {
        $seller = $this->createVerifiedSeller();
        $category = Category::create([
            'name' => 'Buku',
            'slug' => 'buku',
            'listing_type' => 'product',
            'status' => 'active',
        ]);

        $product = Product::create([
            'seller_id' => $seller->id,
            'category_id' => $category->id,
            'listing_type' => 'product',
            'name' => 'Buku Kalkulus',
            'slug' => 'buku-kalkulus',
            'description' => 'Buku kalkulus edisi terbaru masih mulus.',
            'price' => 45000,
            'condition' => 'used',
            'stock' => 1,
            'status' => 'active',
            'published_at' => now(),
        ]);

        $this->actingAs($seller)
            ->putJson("/api/seller/products/{$product->id}", [
                'status' => 'draft',
                'price' => 40000,
            ])
            ->assertStatus(200)
            ->assertJsonPath('product.status', 'draft');

        $this->actingAs($seller)
            ->putJson("/api/seller/products/{$product->id}", ['status' => 'active'])
            ->assertStatus(200)
            ->assertJsonPath('product.status', 'active');
    }

    public function test_anonymous_feedback_submission(): void
    {
        $this->postJson('/api/feedback', [
            'category' => 'saran',
            'message' => 'Tambahkan fitur filter harga di katalog mahasiswa.',
        ])->assertStatus(201);

        $this->assertDatabaseHas('feedbacks', [
            'category' => 'saran',
            'status' => 'unread',
        ]);
    }

    public function test_new_user_registration_auto_activates_free_starter_seller_with_quota_5(): void
    {
        $this->seed(\Database\Seeders\SellerPlanSeeder::class);

        $res = $this->postJson('/api/auth/register', [
            'name' => 'Mahasiswa Baru',
            'email' => 'mhsbaru@gmail.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ]);

        $res->assertStatus(201)
            ->assertJsonPath('user.seller_account.status', 'active')
            ->assertJsonPath('user.seller_account.listing_quota', 5);

        $user = User::where('email', 'mhsbaru@gmail.com')->firstOrFail();
        $this->assertTrue($user->roles()->where('name', 'seller')->exists());
        $this->assertTrue($user->roles()->where('name', 'student')->exists());

        $this->assertDatabaseHas('seller_plans', [
            'slug' => 'growth',
            'listing_quota' => 15,
            'bonus_boost_quantity' => 3,
        ]);
    }

    public function test_forgot_password_verify_otp_and_reset_password(): void
    {
        $seller = $this->createVerifiedSeller();

        $this->postJson('/api/auth/forgot-password', [
            'email' => $seller->email,
        ])->assertStatus(200);

        $otpRecord = EmailVerificationOtp::where('email', $seller->email)->firstOrFail();

        $verifyRes = $this->postJson('/api/auth/verify-reset-otp', [
            'email' => $seller->email,
            'otp' => $otpRecord->otp,
        ]);

        $verifyRes->assertStatus(200)
            ->assertJsonStructure(['message', 'reset_token']);

        $this->postJson('/api/auth/reset-password', [
            'email' => $seller->email,
            'token' => $verifyRes->json('reset_token'),
            'password' => 'NewPassword123!',
            'password_confirmation' => 'NewPassword123!',
        ])->assertStatus(200);
    }
}
