<?php

namespace App\Observers;

use App\Models\Station;
use App\Models\Playlist;

class StationObserver
{
    /**
     * Handle the Station "created" event.
     */
    public function created(Station $station): void
    {
        Playlist::create([
            'station_id' => $station->id,
            'name' => 'Default Fallback',
            'type' => 'default',
            'is_enabled' => true,
            'is_fallback' => true,
            'weight' => 1,
        ]);
    }
}
