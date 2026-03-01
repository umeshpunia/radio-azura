<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class PodcastEpisode extends Model
{
    use HasUuids;

    protected $fillable = [
        'podcast_id', 'title', 'description', 'audio_path', 'duration_seconds',
        'file_size', 'season', 'episode_number', 'cover_art_path',
        'is_published', 'published_at', 'guid',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'published_at' => 'datetime',
        'duration_seconds' => 'integer',
        'file_size' => 'integer',
        'season' => 'integer',
        'episode_number' => 'integer',
    ];

    protected $appends = ['audio_url', 'formatted_duration', 'formatted_size'];

    protected static function booted(): void
    {
        static::creating(function ($episode) {
            if (empty($episode->guid)) {
                $episode->guid = (string) Str::uuid();
            }
        });
    }

    public function podcast(): BelongsTo
    {
        return $this->belongsTo(Podcast::class);
    }

    public function getAudioUrlAttribute(): ?string
    {
        return $this->audio_path ? asset('storage/' . $this->audio_path) : null;
    }

    public function getFormattedDurationAttribute(): string
    {
        $m = intdiv($this->duration_seconds, 60);
        $s = $this->duration_seconds % 60;
        return sprintf('%d:%02d', $m, $s);
    }

    public function getFormattedSizeAttribute(): string
    {
        $bytes = $this->file_size;
        if ($bytes >= 1073741824) return round($bytes / 1073741824, 2) . ' GB';
        if ($bytes >= 1048576) return round($bytes / 1048576, 1) . ' MB';
        if ($bytes >= 1024) return round($bytes / 1024, 1) . ' KB';
        return $bytes . ' B';
    }
}
