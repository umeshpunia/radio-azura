<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DjScheduleSlot extends Model
{
    use HasUuids;

    protected $fillable = [
        'station_id',
        'dj_account_id',
        'day_of_week',
        'start_time',
        'end_time',
        'title',
        'is_active',
        'auto_enable_source',
    ];

    protected $casts = [
        'day_of_week' => 'integer',
        'is_active' => 'boolean',
        'auto_enable_source' => 'boolean',
    ];

    protected $appends = ['day_name'];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function djAccount(): BelongsTo
    {
        return $this->belongsTo(DjAccount::class);
    }

    public function getDayNameAttribute(): string
    {
        return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][$this->day_of_week] ?? '';
    }

    public function isCurrentlyActive(): bool
    {
        if (!$this->is_active) return false;

        $now = now();
        if ($now->dayOfWeek !== $this->day_of_week) return false;

        $currentTime = $now->format('H:i:s');
        return $currentTime >= $this->start_time && $currentTime <= $this->end_time;
    }

    public static function hasConflict(string $stationId, int $dayOfWeek, string $startTime, string $endTime, ?string $excludeId = null): bool
    {
        return static::where('station_id', $stationId)
            ->where('day_of_week', $dayOfWeek)
            ->where('is_active', true)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->where(function ($q) use ($startTime, $endTime) {
                $q->whereBetween('start_time', [$startTime, $endTime])
                  ->orWhereBetween('end_time', [$startTime, $endTime])
                  ->orWhere(function ($q2) use ($startTime, $endTime) {
                      $q2->where('start_time', '<=', $startTime)
                         ->where('end_time', '>=', $endTime);
                  });
            })
            ->exists();
    }
}
