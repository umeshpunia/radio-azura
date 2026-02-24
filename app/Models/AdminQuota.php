<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class AdminQuota extends Model
{
    use HasUuids;

    protected $fillable = [
        'user_id',
        'max_stations',
        'max_team_members',
        'max_storage_gb',
        'max_playlists',
        'max_bandwidth_gb',
        'max_listeners',
        'storage_driver',
        'storage_root_path',
        'expires_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
    ];
}
