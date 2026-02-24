<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class ListenerSession extends Model
{
    use HasUuids;

    protected $fillable = [
        'station_id',
        'mount_point_id',
        'ip_address',
        'user_agent',
        'connected_at',
        'disconnected_at',
        'bytes_transferred',
        'country_code',
    ];

    protected $casts = [
        'connected_at' => 'datetime',
        'disconnected_at' => 'datetime',
        'bytes_transferred' => 'integer',
    ];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function mountPoint(): BelongsTo
    {
        return $this->belongsTo(MountPoint::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereNull('disconnected_at');
    }

    public function scopeForStation(Builder $query, string $stationId): Builder
    {
        return $query->where('station_id', $stationId);
    }
}
