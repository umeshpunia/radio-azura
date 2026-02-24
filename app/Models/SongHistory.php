<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SongHistory extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'station_id',
        'media_id',
        'artist',
        'title',
        'played_at',
        'duration_played',
    ];

    protected $casts = [
        'played_at' => 'datetime',
    ];

    public function station()
    {
        return $this->belongsTo(Station::class);
    }

    public function media()
    {
        return $this->belongsTo(Media::class);
    }
}
