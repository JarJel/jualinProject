<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductBoost extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'boost_transaction_id',
        'seller_id',
        'starts_at',
        'ends_at',
        'status',
        'cancel_reason',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function boostTransaction(): BelongsTo
    {
        return $this->belongsTo(BoostTransaction::class, 'boost_transaction_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(SellerAccount::class, 'seller_id');
    }
}
