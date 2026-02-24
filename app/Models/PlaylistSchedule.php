<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\Pivot;

class PlaylistSchedule extends Pivot
{
    use HasUuids;

    protected $table = 'playlist_schedules';
    
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'schedule_id',
        'playlist_id',
        'weight',
    ];

    protected $casts = [
        'weight' => 'integer',
    ];
}
