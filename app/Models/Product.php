<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'seller_id',
        'category_id',
        'listing_type',
        'name',
        'slug',
        'description',
        'price',
        'condition',
        'stock',
        'pricing_type',
        'service_duration',
        'service_area',
        'location',
        'status',
        'published_at',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'stock' => 'integer',
        'views_count' => 'integer',
        'wa_clicks_count' => 'integer',
        'published_at' => 'datetime',
    ];

    protected $appends = ['primary_image_url', 'is_boosted'];

    public function getIsBoostedAttribute(): bool
    {
        if (array_key_exists('is_boosted', $this->attributes)) {
            return (bool) $this->attributes['is_boosted'];
        }

        if ($this->relationLoaded('activeBoost')) {
            return $this->activeBoost !== null;
        }

        if ($this->relationLoaded('boosts')) {
            return $this->boosts->contains(
                fn (ProductBoost $boost) => $boost->status === 'active' && $boost->ends_at && $boost->ends_at->isFuture()
            );
        }

        return $this->activeBoost()->exists();
    }

    public function getPrimaryImageUrlAttribute(): ?string
    {
        $primary = $this->images->firstWhere('is_primary', true) ?? $this->images->first();
        return $primary ? $primary->url : null;
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function primaryImage(): HasOne
    {
        return $this->hasOne(ProductImage::class)->where('is_primary', true);
    }

    public function boosts(): HasMany
    {
        return $this->hasMany(ProductBoost::class, 'product_id');
    }

    public function activeBoost(): HasOne
    {
        return $this->hasOne(ProductBoost::class, 'product_id')
            ->where('status', 'active')
            ->where('ends_at', '>', now());
    }

    public function scopeWithBoostStatus($query)
    {
        return $query->withExists([
            'boosts as is_boosted' => fn ($q) => $q->where('status', 'active')->where('ends_at', '>', now()),
        ]);
    }
}
