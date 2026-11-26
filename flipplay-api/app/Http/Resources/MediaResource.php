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
            'users' => UserResource::collection($this->whenLoaded('users')),
        ];
    }
}
