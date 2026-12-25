<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('PATCH') ? 'sometimes' : 'required';

        return [
            'type' => [$required, 'string', Rule::in(['Anime', 'Drama', 'Manga', 'Light Novel'])],
            'title' => [$required, 'string', 'max:255', Rule::unique('media', 'title')->ignore($this->route('media'))],
            'genres' => [$required, 'array', 'min:1'],
            'genres.*' => ['string'],
            'rating' => [$required, 'numeric', 'between:0,10'],
            'year' => [$required, 'integer', 'between:1900,2100'],
            'status' => [$required, Rule::in(['Tamat', 'Tayang', 'Hiatus'])],
            'summary' => ['nullable', 'string'],
            'length' => [$required, 'integer', 'min:0'],
            'file_path' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'type.required' => 'Jenis media wajib diisi',
            'type.in' => 'Jenis media harus Anime, Drama, Manga, atau Light Novel',
            'title.required' => 'Judul media wajib diisi',
            'title.unique' => 'Judul media sudah ada',
            'genres.required' => 'Genre wajib diisi',
            'rating.between' => 'Rating harus antara 0 sampai 10',
            'status.in' => 'Status harus Tamat, Tayang, atau Hiatus',
            'file_path.image' => 'File harus berupa gambar',
            'file_path.mimes' => 'Tipe file harus jpg, jpeg, png, atau webp',
            'file_path.max' => 'Ukuran file maksimal 2 MB',
        ];
    }
}
