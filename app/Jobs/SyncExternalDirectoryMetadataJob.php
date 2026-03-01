<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

use App\Models\Station;
use App\Models\SongHistory;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SyncExternalDirectoryMetadataJob implements ShouldQueue
{
    use Queueable;

    public $station;
    public $songHistory;

    /**
     * Create a new job instance.
     */
    public function __construct(Station $station, SongHistory $songHistory)
    {
        $this->station = $station;
        $this->songHistory = $songHistory;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Get all enabled external API configurations for this station
        $externalApis = $this->station->externalApis()->where('is_enabled', true)->get();

        foreach ($externalApis as $apiConfig) {
            if ($apiConfig->type === 'tunein') {
                $this->pingTuneIn($apiConfig->credentials);
            }
            // Future handlers like 'zeno', 'radio-net', etc. can go here
        }
    }

    /**
     * Ping the TuneIn AIR API with Now Playing metadata.
     * TuneIn AIR API endpoint: http://air.radiotime.com/Playing.ashx
     */
    private function pingTuneIn(array $credentials): void
    {
        $stationId = $credentials['station_id'] ?? null;
        $partnerId = $credentials['partner_id'] ?? null;
        $partnerKey = $credentials['partner_key'] ?? null;

        if (!$stationId || !$partnerId || !$partnerKey) {
            Log::warning("TuneIn API credentials missing for station {$this->station->id}.");
            return;
        }

        $artist = $this->songHistory->artist ?? 'Unknown Artist';
        $title = $this->songHistory->title ?? 'Unknown Title';

        try {
            $response = Http::get('http://air.radiotime.com/Playing.ashx', [
                'partnerId'  => $partnerId,
                'partnerKey' => $partnerKey,
                'id'         => $stationId,
                'title'      => $title,
                'artist'     => $artist,
                // optionally add "commercial=true" here if it was a jingle.
            ]);

            if (!$response->successful()) {
                Log::error("TuneIn API Ping failed for station {$this->station->id}: " . $response->body());
            }
        } catch (\Exception $e) {
            Log::error("Exception pinging TuneIn for station {$this->station->id}: " . $e->getMessage());
        }
    }
}
