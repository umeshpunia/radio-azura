<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Schedule extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'station_id',
        'name',
        'is_active',
        'start_time',
        'end_time',
        'start_date',
        'end_date',
        'days_of_week',
        'type',
        'weight',
        'priority',
        'grace_period_minutes',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'days_of_week' => 'array',
        'weight' => 'integer',
    ];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function playlists(): BelongsToMany
    {
        return $this->belongsToMany(Playlist::class, 'playlist_schedules')
            ->using(PlaylistSchedule::class)
            ->withPivot(['id', 'weight'])
            ->withTimestamps();
    }
}
