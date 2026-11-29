<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SellerAccount extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'status',
        'listing_quota',
        'total_quota_purchased',
        'activated_at',
    ];

    protected $casts = [
        'listing_quota' => 'integer',
        'total_quota_purchased' => 'integer',
        'activated_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(RegistrationPayment::class);
    }

    public function entitlements(): HasMany
    {
        return $this->hasMany(SellerEntitlement::class, 'seller_id');
    }

    public function boostTransactions(): HasMany
    {
        return $this->hasMany(BoostTransaction::class, 'seller_id');
    }

    public function productBoosts(): HasMany
    {
        return $this->hasMany(ProductBoost::class, 'seller_id');
    }
}
