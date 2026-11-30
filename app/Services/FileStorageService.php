<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FileStorageService
{
    /**
     * Dapatkan disk publik aktif (local 'public' di dev atau 's3_public' di prod)
     */
    public static function getPublicDisk(): string
    {
        return config('filesystems.public_disk', 'public');
    }

    /**
     * Dapatkan disk privat aktif (local 'private' di dev atau 's3_private' di prod)
     */
    public static function getPrivateDisk(): string
    {
        return config('filesystems.private_disk', 'private');
    }

    /**
     * Unggah Foto Listing Produk / Jasa (Publik)
     * Disimpan di folder: products/{year}/{month}/...
     */
    public function uploadProductImage(UploadedFile $file): string
    {
        $disk = self::getPublicDisk();
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = 'products/' . date('Y/m');

        return $file->storeAs($path, $filename, $disk);
    }

    /**
     * Unggah Foto Dokumen KTM Mahasiswa (Privat - Terisolasi Aman)
     * Disimpan di storage privat: ktm_documents/{year}/...
     * Tidak dapat diakses via URL publik tanpa otorisasi admin.
     */
    public function uploadStudentKtm(UploadedFile $file, int $userId): string
    {
        $disk = self::getPrivateDisk();
        $filename = 'ktm_u' . $userId . '_' . Str::random(16) . '.' . $file->getClientOriginalExtension();
        $path = 'ktm_documents/' . date('Y');

        return $file->storeAs($path, $filename, $disk);
    }

    /**
     * Unggah Bukti Pembayaran QRIS Statis Rp1.000 (Privat - Terisolasi Aman)
     * Disimpan di storage privat: payment_proofs/{year}/...
     */
    public function uploadPaymentProof(UploadedFile $file, int $userId): string
    {
        $disk = self::getPrivateDisk();
        $filename = 'pay_u' . $userId . '_' . Str::random(16) . '.' . $file->getClientOriginalExtension();
        $path = 'payment_proofs/' . date('Y');

        return $file->storeAs($path, $filename, $disk);
    }

    /**
     * Generate URL Akses Gambar Produk (Publik)
     */
    public function getPublicUrl(string $path): string
    {
        return Storage::disk(self::getPublicDisk())->url($path);
    }

    /**
     * Dapatkan URL bertanda tangan sementara (Temporary Signed URL) untuk dokumen privat (KTM/Bukti Bayar)
     * Berguna untuk Superadmin saat meninjau dokumen di dashboard admin (berlaku misal 15 menit).
     */
    public function getPrivateDocumentUrl(string $path, int $expirationMinutes = 15): string
    {
        $disk = self::getPrivateDisk();

        // Jika menggunakan S3/R2/Spaces, gunakan temporaryUrl S3 bawaan
        if (str_contains($disk, 's3')) {
            return Storage::disk($disk)->temporaryUrl($path, now()->addMinutes($expirationMinutes));
        }

        // Jika local disk, gunakan route signed URL internal Laravel
        return url()->temporarySignedRoute(
            'private.document.download',
            now()->addMinutes($expirationMinutes),
            ['path' => base64_encode($path)]
        );
    }

    /**
     * Hapus berkas dari storage
     */
    public function deleteFile(string $path, bool $isPrivate = false): bool
    {
        $disk = $isPrivate ? self::getPrivateDisk() : self::getPublicDisk();
        return Storage::disk($disk)->delete($path);
    }
}
