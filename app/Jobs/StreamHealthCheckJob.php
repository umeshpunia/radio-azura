<?php

namespace App\Jobs;

use App\Models\Station;
use App\Services\FailoverService;
use App\Services\ListenerTrackingService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class StreamHealthCheckJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function handle(FailoverService $failover, ListenerTrackingService $listenerTracking): void
    {
        $activeStations = Station::where('is_active', true)->get();

        foreach ($activeStations as $station) {
            try {
                // Health check (auto-restarts crashed services)
                $health = $failover->healthCheck($station);

                // Sync listener data from Icecast
                if ($health['icecast']) {
                    $listenerTracking->syncFromIcecast($station);
                }

                if (!$health['healthy']) {
                    Log::warning("StreamHealthCheck: Station {$station->name} unhealthy", $health);
                }
            } catch (\Exception $e) {
                Log::error("StreamHealthCheck failed for station {$station->id}: {$e->getMessage()}");
            }
        }
    }
}
