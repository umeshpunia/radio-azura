<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class CdnEdgeNode extends Model
{
    use HasUuids;

    protected $fillable = [
        'station_id',
        'name',
        'url',
        'region',
        'is_active',
        'is_primary',
        'max_listeners',
        'current_listeners',
        'last_health_check_at',
        'health_status',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'is_primary' => 'boolean',
        'max_listeners' => 'integer',
        'current_listeners' => 'integer',
        'last_health_check_at' => 'datetime',
    ];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeHealthy(Builder $query): Builder
    {
        return $query->where('health_status', 'healthy');
    }

    /**
     * Check if this node has capacity for more listeners.
     */
    public function hasCapacity(): bool
    {
        if (!$this->max_listeners) {
            return true;
        }
        return $this->current_listeners < $this->max_listeners;
    }
}
