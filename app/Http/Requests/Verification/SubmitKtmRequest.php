<?php

namespace App\Http\Requests\Verification;

use Illuminate\Foundation\Http\FormRequest;

class SubmitKtmRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ktm_image' => [
                'required',
                'file',
                'image',
                'mimes:jpeg,jpg,png,webp',
                'max:3072', // Maksimal 3MB
            ],
            'student_number' => ['nullable', 'string', 'max:50'],
            'university_id' => ['nullable', 'exists:universities,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'ktm_image.required' => 'Foto atau scan Kartu Tanda Mahasiswa (KTM) wajib diunggah.',
            'ktm_image.image' => 'Berkas yang diunggah harus berupa gambar (JPG, PNG, atau WEBP).',
            'ktm_image.max' => 'Ukuran berkas KTM maksimal 3 MB.',
            'university_id.exists' => 'Universitas yang dipilih tidak valid.',
        ];
    }
}
