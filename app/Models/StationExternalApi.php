<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StationExternalApi extends Model
{
    protected $table = 'station_external_integrations';

    protected $fillable = [
        'station_id',
        'type',
        'credentials',
        'is_enabled',
    ];

    protected $casts = [
        'credentials' => 'array',
        'is_enabled' => 'boolean',
    ];

    public function station()
    {
        return $this->belongsTo(Station::class);
    }
}
