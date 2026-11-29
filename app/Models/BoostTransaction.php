<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BoostTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_id',
        'boost_package_id',
        'payment_id',
        'source_type',
        'quantity',
        'remaining_quantity',
        'duration_days',
        'status',
        'granted_at',
        'expired_at',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'remaining_quantity' => 'integer',
        'duration_days' => 'integer',
        'granted_at' => 'datetime',
        'expired_at' => 'datetime',
    ];

    public function seller(): BelongsTo
    {
        return $this->belongsTo(SellerAccount::class, 'seller_id');
    }

    public function boostPackage(): BelongsTo
    {
        return $this->belongsTo(BoostPackage::class, 'boost_package_id');
    }

    public function productBoosts(): HasMany
    {
        return $this->hasMany(ProductBoost::class, 'boost_transaction_id');
    }
}
