<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LiveRecording extends Model
{
    use HasUuids;

    protected $fillable = [
        'station_id',
        'dj_account_id',
        'filename',
        'path',
        'format',
        'file_size',
        'duration_seconds',
        'started_at',
        'ended_at',
        'status',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
        'file_size' => 'integer',
        'duration_seconds' => 'integer',
    ];

    protected $appends = ['formatted_duration', 'formatted_size'];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    public function djAccount(): BelongsTo
    {
        return $this->belongsTo(DjAccount::class);
    }

    public function getFormattedDurationAttribute(): string
    {
        $m = intdiv($this->duration_seconds, 60);
        $s = $this->duration_seconds % 60;
        return sprintf('%d:%02d', $m, $s);
    }

    public function getFormattedSizeAttribute(): string
    {
        $bytes = $this->file_size;
        if ($bytes >= 1073741824) return round($bytes / 1073741824, 2) . ' GB';
        if ($bytes >= 1048576) return round($bytes / 1048576, 1) . ' MB';
        if ($bytes >= 1024) return round($bytes / 1024, 1) . ' KB';
        return $bytes . ' B';
    }
}
