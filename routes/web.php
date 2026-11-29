<?php

use Illuminate\Support\Facades\Route;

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

Route::get('/login', function () {
    return view('app');
})->name('login');

Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!docs|private-document).*$');
