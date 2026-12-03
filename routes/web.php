<?php

use App\Http\Controllers\SeoWebController;
use App\Http\Controllers\SitemapController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

// Dokumentasi API (Swagger UI)
Route::get('/docs', function () {
    return file_get_contents(public_path('docs/index.html'));
});

// Route Akses Dokumen Privat Terlindungi (KTM & Bukti Transfer) via Temporary Signed URL
Route::get('/private-document/{path}', function (string $path) {
    $decodedPath = base64_decode($path);
    $disk = config('filesystems.private_disk', 'private');

    if (!Storage::disk($disk)->exists($decodedPath)) {
        abort(404, 'Dokumen tidak ditemukan.');
    }

    return Storage::disk($disk)->response($decodedPath);
})->name('private.document.download')->middleware('signed');

// Dynamic XML Sitemap untuk SEO (stateless tanpa cookie session/CSRF)
Route::get('/sitemap.xml', [SitemapController::class, 'index'])
    ->withoutMiddleware([
        \Illuminate\Cookie\Middleware\EncryptCookies::class,
        \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
        \Illuminate\Session\Middleware\StartSession::class,
        \Illuminate\View\Middleware\ShareErrorsFromSession::class,
        \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class,
        \Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class,
    ])
    ->name('sitemap');

// Halaman Publik SEO & GEO dengan Server-Side Metadata Injection
Route::get('/', [SeoWebController::class, 'home'])->name('home');
Route::get('/produk/{slug}', [SeoWebController::class, 'product'])->name('seo.product');
Route::get('/kampus/{slug}', [SeoWebController::class, 'kampus'])->name('seo.kampus');
Route::get('/area/{slug}', [SeoWebController::class, 'area'])->name('seo.area');
Route::get('/toko/{id}', [SeoWebController::class, 'storefront'])->whereNumber('id')->name('seo.storefront');

Route::get('/login', [SeoWebController::class, 'fallback'])->name('login');

Route::get('/{any}', [SeoWebController::class, 'fallback'])
    ->where('any', '^(?!docs|private-document|sitemap\.xml).*$');
