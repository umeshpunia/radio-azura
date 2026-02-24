<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StationPlaybackRule extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'station_id',
        'rule_name',
        'settings',
        'is_active',
        'track_separation_mins',
        'artist_separation_mins',
        'album_separation_mins',
        'title_separation_mins',
        'strict_mode',
    ];

    protected $casts = [
        'settings' => 'array',
        'is_active' => 'boolean',
        'strict_mode' => 'boolean',
    ];

    public function station()
    {
        return $this->belongsTo(Station::class);
    }
}
