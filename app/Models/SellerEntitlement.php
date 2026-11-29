<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SellerEntitlement extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_id',
        'seller_plan_id',
        'payment_id',
        'previous_quota',
        'granted_quota',
        'purchased_amount',
        'granted_at',
    ];

    protected $casts = [
        'previous_quota' => 'integer',
        'granted_quota' => 'integer',
        'purchased_amount' => 'integer',
        'granted_at' => 'datetime',
    ];

    public function seller(): BelongsTo
    {
        return $this->belongsTo(SellerAccount::class, 'seller_id');
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(SellerPlan::class, 'seller_plan_id');
    }
}
