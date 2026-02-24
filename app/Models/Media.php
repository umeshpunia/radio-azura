<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    use HasUuids;

    protected $fillable = [
        'user_id',
        'path',
        // Basic tags
        'title',
        'artist',
        'album',
        'genre',
        'year',
        'track_number',
        'composer',
        // Technical data
        'duration',
        'duration_formatted',
        'bitrate',
        'sample_rate',
        'channels',
        'channel_mode',
        'filesize',
        'mime_type',
        'format',
        'encoder',
        'bitrate_mode',
        // Cover art + extras
        'art_path',
        'custom_metadata',
        'is_explicit',
    ];

    protected $casts = [
        'custom_metadata' => 'array',
        'duration' => 'float',
        'filesize' => 'integer',
        'bitrate' => 'integer',
        'sample_rate' => 'integer',
        'channels' => 'integer',
        'is_explicit' => 'boolean',
    ];

    /**
     * Get the cover art URL (or null).
     */
    public function getCoverUrlAttribute(): ?string
    {
        if (!$this->art_path) return null;
        return asset('storage/' . $this->art_path);
    }

    protected $appends = ['cover_url'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function playlists()
    {
        return $this->belongsToMany(Playlist::class, 'playlist_media')
            ->withPivot(['id', 'weight', 'sort_order'])
            ->withTimestamps();
    }
}
