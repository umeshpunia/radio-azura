<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DjAccount extends Model
{
    use HasUuids;

    protected $fillable = [
        'station_id',
        'username',
        'password',
        'display_name',
        'is_active',
        'max_duration_minutes',
        'allowed_ip',
        'last_connected_at',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'last_connected_at' => 'datetime',
    ];

    protected $hidden = [
        'password',
    ];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function isCurrentlyLive(): bool
    {
        if (!$this->last_connected_at) {
            return false;
        }

        // Consider live if connected within the last 5 minutes
        return $this->last_connected_at->diffInMinutes(now()) < 5;
    }
}
