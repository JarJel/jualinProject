<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Nonaktifkan Product Boost yang masa aktifnya sudah berakhir secara otomatis
Schedule::call(function () {
    app(\App\Services\BoostService::class)->expireFinishedBoosts();
})->hourly();
