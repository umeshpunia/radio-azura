<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StationConfigSnapshot extends Model
{
    use HasUuids;

    protected $fillable = [
        'station_id',
        'changed_by',
        'config_data',
        'reason',
        'version',
    ];

    protected $casts = [
        'config_data' => 'array',
        'version' => 'integer',
    ];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function changedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }

    /**
     * Create a snapshot of the current station config.
     */
    public static function capture(Station $station, ?string $reason = null, ?string $userId = null): self
    {
        $latestVersion = static::where('station_id', $station->id)->max('version') ?? 0;

        return static::create([
            'station_id' => $station->id,
            'changed_by' => $userId ?? auth()->id(),
            'config_data' => $station->toArray(),
            'reason' => $reason ?? 'Settings updated',
            'version' => $latestVersion + 1,
        ]);
    }
}
