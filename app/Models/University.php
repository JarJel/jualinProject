<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class University extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'email_domains',
        'logo',
        'website',
        'city',
        'province',
        'status',
    ];

    protected $casts = [
        'email_domains' => 'array',
    ];

    public function userProfiles(): HasMany
    {
        return $this->hasMany(UserProfile::class);
    }
}
