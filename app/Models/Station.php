<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Station extends Model
{
    use HasUuids;

    protected $fillable = [
        'user_id',
        'name',
        'description',
        'timezone',
        'language',
        'logo_path',
        'is_public',
        'social_links',
        'theme_colors',
        'custom_css',
        'bitrate',
        'format',
        'source_password',
        'max_listeners',
        'fallback_mount',
        'is_active',
        'crossfade_enabled',
        'crossfade_duration',
        'normalization_enabled',
        'silence_detection_enabled',
        'silence_threshold_db',
        'silence_duration_seconds',
        'liquidsoap_pid',
        'icecast_pid',
        'stream_key',
        'allowed_source_ips',
        'geo_block_countries',
        'stream_key_rotated_at',
        'enable_on_demand',
        'notify_on_song_change',
        'notification_emails',
    ];

    protected $casts = [
        'social_links' => 'array',
        'theme_colors' => 'array',
        'is_public' => 'boolean',
        'is_active' => 'boolean',
        'enable_on_demand' => 'boolean',
        'crossfade_enabled' => 'boolean',
        'crossfade_duration' => 'float',
        'normalization_enabled' => 'boolean',
        'silence_detection_enabled' => 'boolean',
        'allowed_source_ips' => 'array',
        'geo_block_countries' => 'array',
        'stream_key_rotated_at' => 'datetime',
        'notify_on_song_change' => 'boolean',
        'notification_emails' => 'array',
    ];

    public function playlists()
    {
        return $this->hasMany(Playlist::class);
    }

    public function externalApis()
    {
        return $this->hasMany(StationExternalApi::class);
    }

    public function schedules()
    {
        return $this->hasMany(Schedule::class);
    }

    public function mountPoints()
    {
        return $this->hasMany(MountPoint::class);
    }

    public function djAccounts()
    {
        return $this->hasMany(DjAccount::class);
    }

    public function listenerSessions()
    {
        return $this->hasMany(ListenerSession::class);
    }

    public function cdnEdgeNodes()
    {
        return $this->hasMany(CdnEdgeNode::class);
    }

    public function webhooks()
    {
        return $this->hasMany(Webhook::class);
    }

    public function programs()
    {
        return $this->hasMany(Program::class);
    }

    public function podcasts()
    {
        return $this->hasMany(Podcast::class);
    }

    /**
     * Get the default mount point for this station.
     */
    public function defaultMount(): ?MountPoint
    {
        return $this->mountPoints()
            ->where('is_default', true)
            ->where('is_active', true)
            ->first()
            ?? $this->mountPoints()->where('is_active', true)->first();
    }
}
