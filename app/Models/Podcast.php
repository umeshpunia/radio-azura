<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Podcast extends Model
{
    use HasUuids;

    protected $fillable = [
        'station_id', 'title', 'description', 'author', 'cover_art_path',
        'language', 'category', 'explicit', 'website_url', 'is_published',
    ];

    protected $casts = [
        'explicit' => 'boolean',
        'is_published' => 'boolean',
    ];

    protected $appends = ['cover_art_url', 'rss_url', 'episode_count'];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function episodes(): HasMany
    {
        return $this->hasMany(PodcastEpisode::class)->orderByDesc('published_at');
    }

    public function getCoverArtUrlAttribute(): ?string
    {
        return $this->cover_art_path ? asset('storage/' . $this->cover_art_path) : null;
    }

    public function getRssUrlAttribute(): string
    {
        return url("/api/public/podcasts/{$this->id}/feed.xml");
    }

    public function getEpisodeCountAttribute(): int
    {
        return $this->episodes()->count();
    }
}
