<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = [
        'type', 'title', 'genres', 'rating', 'year', 'status', 'summary', 'length', 'file_path',
    ];

    protected $casts = [
        'genres' => 'array',
        'rating' => 'float',
        'year' => 'integer',
        'length' => 'integer',
    ];

    public function users()
    {
        return $this->belongsToMany(User::class, 'media_user')->withTimestamps();
    }

    public function scopeSearchTitle($query, $title)
    {
        if (is_string($title) && $title !== '') {
            return $query->where('title', 'like', "%{$title}%");
        }

        return $query;
    }
}
