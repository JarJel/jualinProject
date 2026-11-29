<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $userId = $this->user()->id;

        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'username' => ['sometimes', 'nullable', 'string', 'max:50', 'unique:user_profiles,username,' . $userId . ',user_id'],
            'bio' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'whatsapp_number' => ['sometimes', 'nullable', 'string', 'max:20'],
            'city' => ['sometimes', 'nullable', 'string', 'max:100'],
            'graduation_year' => ['sometimes', 'nullable', 'integer', 'min:2000', 'max:2035'],
        ];
    }
}
