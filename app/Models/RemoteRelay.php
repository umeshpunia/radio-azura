<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RemoteRelay extends Model
{
    use HasUuids;

    protected $fillable = ['station_id', 'name', 'url', 'port', 'mount', 'password', 'is_active', 'type', 'last_connected_at'];

    protected $casts = ['is_active' => 'boolean', 'last_connected_at' => 'datetime'];
    protected $hidden = ['password'];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }
}
