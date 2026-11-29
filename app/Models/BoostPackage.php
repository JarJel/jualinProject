<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BoostPackage extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'price',
        'quantity',
        'duration_days',
        'is_active',
    ];

    protected $casts = [
        'price' => 'integer',
        'quantity' => 'integer',
        'duration_days' => 'integer',
        'is_active' => 'boolean',
    ];
}
