<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SellerPlan extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'price',
        'listing_quota',
        'bonus_boost_quantity',
        'bonus_boost_duration_days',
        'is_active',
    ];

    protected $casts = [
        'price' => 'integer',
        'listing_quota' => 'integer',
        'bonus_boost_quantity' => 'integer',
        'bonus_boost_duration_days' => 'integer',
        'is_active' => 'boolean',
    ];
}
