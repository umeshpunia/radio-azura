<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Playlist extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'station_id',
        'name',
        'type',
        'is_enabled',
        'is_fallback',
        'weight',
    ];

    protected $casts = [
        'is_enabled' => 'boolean',
        'is_fallback' => 'boolean',
        'weight' => 'integer',
    ];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function media(): BelongsToMany
    {
        return $this->belongsToMany(Media::class, 'playlist_media')
            ->withPivot(['id', 'weight', 'sort_order'])
            ->withTimestamps();
    }

    public function schedules(): BelongsToMany
    {
        return $this->belongsToMany(Schedule::class, 'playlist_schedules')
            ->using(PlaylistSchedule::class)
            ->withPivot(['id', 'weight'])
            ->withTimestamps();
    }
}
