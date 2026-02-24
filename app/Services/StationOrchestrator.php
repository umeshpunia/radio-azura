<?php

namespace App\Services;

use App\Models\Station;
use Illuminate\Support\Facades\Log;

class StationOrchestrator
{
    public function __construct(
        private IcecastConfigGenerator $icecastConfig,
        private IcecastProcessManager $icecastProcess,
        private LiquidsoapConfigGenerator $liquidsoapConfig,
        private LiquidsoapProcessManager $liquidsoapProcess,
    ) {}

    /**
     * Start all streaming services for a station.
     * Order: generate configs → start Icecast → start Liquidsoap
     */
    public function startStation(Station $station): array
    {
        $results = ['icecast' => false, 'liquidsoap' => false, 'errors' => []];

        // Step 1: Generate configs
        try {
            $this->icecastConfig->saveConfig($station);
            $this->liquidsoapConfig->saveConfig($station);
        } catch (\Exception $e) {
            $results['errors'][] = "Config generation failed: {$e->getMessage()}";
            Log::error("Config generation failed for station {$station->id}: {$e->getMessage()}");
            return $results;
        }

        // Step 2: Start Icecast first (Liquidsoap outputs to it)
        $results['icecast'] = $this->icecastProcess->start($station);
        if (!$results['icecast']) {
            $results['errors'][] = 'Icecast failed to start';
            Log::error("Icecast failed to start for station {$station->id}");
            return $results;
        }

        // Brief delay for Icecast to be ready to accept connections
        usleep(500000);

        // Step 3: Start Liquidsoap
        $results['liquidsoap'] = $this->liquidsoapProcess->start($station);
        if (!$results['liquidsoap']) {
            $results['errors'][] = 'Liquidsoap failed to start';
            Log::warning("Liquidsoap failed to start for station {$station->id}, retrying...");

            // Auto-retry once
            usleep(2000000);
            $results['liquidsoap'] = $this->liquidsoapProcess->start($station);
            if (!$results['liquidsoap']) {
                $results['errors'][] = 'Liquidsoap retry also failed';
            }
        }

        // Update station active status
        if ($results['icecast'] && $results['liquidsoap']) {
            $station->update(['is_active' => true]);
            Log::info("Station {$station->id} fully started");
        }

        return $results;
    }

    /**
     * Stop all streaming services for a station.
     * Order: stop Liquidsoap first → stop Icecast
     */
    public function stopStation(Station $station): array
    {
        $results = ['icecast' => false, 'liquidsoap' => false];

        // Stop Liquidsoap first (so it doesn't error when Icecast goes away)
        $results['liquidsoap'] = $this->liquidsoapProcess->stop($station);
        usleep(500000);

        // Then stop Icecast
        $results['icecast'] = $this->icecastProcess->stop($station);

        $station->update(['is_active' => false]);
        Log::info("Station {$station->id} stopped");

        return $results;
    }

    /**
     * Graceful restart: reload Icecast config (SIGHUP), restart Liquidsoap.
     */
    public function restartStation(Station $station): array
    {
        $results = ['icecast' => false, 'liquidsoap' => false, 'errors' => []];

        // Regenerate configs
        $this->icecastConfig->saveConfig($station);
        $this->liquidsoapConfig->saveConfig($station);

        // Gracefully reload Icecast (keeps listeners connected)
        $results['icecast'] = $this->icecastProcess->reload($station);

        // Restart Liquidsoap (unavoidable brief audio gap)
        $results['liquidsoap'] = $this->liquidsoapProcess->restart($station);

        if (!$results['icecast'] || !$results['liquidsoap']) {
            $results['errors'][] = 'One or more services failed during restart';
        }

        return $results;
    }

    /**
     * Hot-reload configs without full restart.
     */
    public function reloadConfig(Station $station): array
    {
        $this->icecastConfig->saveConfig($station);
        $this->liquidsoapConfig->saveConfig($station);

        return [
            'icecast' => $this->icecastProcess->reload($station),
            'liquidsoap' => $this->liquidsoapProcess->restart($station),
        ];
    }

    /**
     * Get full streaming status.
     */
    public function status(Station $station): array
    {
        return [
            'station_id' => $station->id,
            'station_name' => $station->name,
            'icecast' => $this->icecastProcess->status($station),
            'liquidsoap' => $this->liquidsoapProcess->status($station),
            'is_active' => $station->is_active,
        ];
    }
}
