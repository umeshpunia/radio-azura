<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class MountPoint extends Model
{
    use HasUuids;

    protected $fillable = [
        'path',
        'status',
        'station_id',
        'format',
        'bitrate',
        'is_default',
        'max_listeners',
        'source_password',
        'relay_url',
        'is_relay',
        'is_active',
    ];

    protected $casts = [
        'bitrate' => 'integer',
        'is_default' => 'boolean',
        'max_listeners' => 'integer',
        'is_relay' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function listenerSessions()
    {
        return $this->hasMany(ListenerSession::class);
    }

    /**
     * Build the full stream URL for this mount point.
     */
    public function getStreamUrlAttribute(): string
    {
        $host = env('ICECAST_HOST', '127.0.0.1');
        $port = env('ICECAST_PORT', 8000);
        return "http://{$host}:{$port}{$this->path}";
    }

    public function scopeActiveForStation(Builder $query, string $stationId): Builder
    {
        return $query->where('station_id', $stationId)->where('is_active', true);
    }
}
