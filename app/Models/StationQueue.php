<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class StationQueue extends Model
{
    use HasUuids;

    protected $fillable = [
        'station_id', 'media_id', 'playlist_id', 'cued_at', 'played_at', 'is_played',
    ];

    protected $casts = [
        'is_played' => 'boolean',
        'cued_at' => 'datetime',
        'played_at' => 'datetime',
    ];

    public function station() { return $this->belongsTo(Station::class); }
    public function media() { return $this->belongsTo(Media::class); }
    public function playlist() { return $this->belongsTo(Playlist::class); }
}
