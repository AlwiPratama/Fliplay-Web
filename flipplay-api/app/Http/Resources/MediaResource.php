<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'title' => $this->title,
            'genres' => $this->genres,
            'rating' => $this->rating,
            'year' => $this->year,
            'status' => $this->status,
            'summary' => $this->summary,
            'length' => $this->length,
            'file_path' => $this->file_path,
            // [POIN 4 - FILE UPLOAD: URL publik file gambar yang siap dipakai frontend]
            'file_url' => $this->file_path ? asset('storage/'.$this->file_path) : null,
            'users' => UserResource::collection($this->whenLoaded('users')),
        ];
    }
}
