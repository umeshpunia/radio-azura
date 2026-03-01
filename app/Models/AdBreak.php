<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdBreak extends Model
{
    use HasUuids;

    protected $fillable = ['station_id', 'name', 'type', 'audio_path', 'duration_seconds', 'schedule', 'priority', 'is_active'];

    protected $casts = [
        'schedule' => 'array',
        'is_active' => 'boolean',
        'duration_seconds' => 'integer',
        'priority' => 'integer',
    ];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function getAudioUrlAttribute(): ?string
    {
        return $this->audio_path ? asset('storage/' . $this->audio_path) : null;
    }
}
