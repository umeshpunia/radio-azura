<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StereoToolProfile extends Model
{
    use HasUuids;

    protected $fillable = ['station_id', 'name', 'binary_path', 'profile_path', 'is_active'];
    protected $casts = ['is_active' => 'boolean'];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }
}
