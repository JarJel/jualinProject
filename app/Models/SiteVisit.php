<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteVisit extends Model
{
    protected $fillable = [
        'visit_date',
        'ip_hash',
        'user_id',
        'hits',
    ];

    protected $casts = [
        'visit_date' => 'date',
        'hits' => 'integer',
    ];
}
