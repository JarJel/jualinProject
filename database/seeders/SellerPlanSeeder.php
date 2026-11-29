<?php

namespace Database\Seeders;

use App\Models\SellerPlan;
use Illuminate\Database\Seeder;

class SellerPlanSeeder extends Seeder
{
    public function run(): void
    {
        $plans = [
            [
                'name' => 'Starter',
                'slug' => 'starter',
                'price' => 1000,
                'listing_quota' => 10,
                'bonus_boost_quantity' => 0,
                'bonus_boost_duration_days' => 0,
                'is_active' => true,
            ],
            [
                'name' => 'Growth',
                'slug' => 'growth',
                'price' => 5000,
                'listing_quota' => 15,
                'bonus_boost_quantity' => 1,
                'bonus_boost_duration_days' => 7,
                'is_active' => true,
            ],
            [
                'name' => 'Business',
                'slug' => 'business',
                'price' => 10000,
                'listing_quota' => 30,
                'bonus_boost_quantity' => 3,
                'bonus_boost_duration_days' => 7,
                'is_active' => true,
            ],
            [
                'name' => 'Pro',
                'slug' => 'pro',
                'price' => 20000,
                'listing_quota' => 60,
                'bonus_boost_quantity' => 5,
                'bonus_boost_duration_days' => 7,
                'is_active' => true,
            ],
        ];

        foreach ($plans as $plan) {
            SellerPlan::updateOrCreate(
                ['slug' => $plan['slug']],
                $plan
            );
        }
    }
}
