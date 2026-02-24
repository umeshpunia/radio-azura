<?php

namespace App\Services;

use App\Models\Station;
use App\Models\Media;
use Illuminate\Support\Facades\Log;

class FailoverService
{
    public function __construct(
        private StationOrchestrator $orchestrator,
        private LiquidsoapProcessManager $liquidsoapProcess,
        private IcecastProcessManager $icecastProcess,
    ) {}

    /**
     * Handle live DJ drop — Liquidsoap switch() handles audio,
     * this records the event and ensures Auto-DJ is healthy.
     */
    public function handleLiveDjDrop(Station $station): void
    {
        Log::info("Failover: Live DJ dropped for station {$station->name}, verifying Auto-DJ...");

        if (!$this->liquidsoapProcess->isRunning($station)) {
            Log::warning("Failover: Liquidsoap not running during DJ drop, restarting...");
            $this->liquidsoapProcess->start($station);
        }
    }

    /**
     * Handle a corrupt or unplayable track.
     */
    public function handleCorruptTrack(Station $station, string $mediaId): void
    {
        $media = Media::find($mediaId);
        if ($media) {
            $media->update(['status' => 'error']);
            Log::warning("Failover: Marked media {$mediaId} as error (corrupt) for station {$station->id}");
        }
    }

    /**
     * Handle missing media file — find a replacement from the same playlist.
     */
    public function handleMissingMedia(Station $station, string $mediaId): ?string
    {
        $media = Media::find($mediaId);
        if (!$media) {
            return null;
        }

        // Find a replacement track from the same station
        $replacement = Media::where('station_id', $station->id)
            ->where('id', '!=', $mediaId)
            ->where('status', 'ready')
            ->inRandomOrder()
            ->first();

        if ($replacement) {
            Log::info("Failover: Substituted missing media {$mediaId} with {$replacement->id}");
            return $replacement->file_path;
        }

        Log::warning("Failover: No replacement found for missing media {$mediaId}");
        return null;
    }

    /**
     * Handle streaming server crash — auto-restart.
     */
    public function handleStreamCrash(Station $station, string $service): void
    {
        Log::error("Failover: {$service} crashed for station {$station->name}, attempting auto-restart...");

        $success = match ($service) {
            'icecast' => $this->icecastProcess->start($station),
            'liquidsoap' => $this->liquidsoapProcess->start($station),
            default => false,
        };

        if ($success) {
            Log::info("Failover: {$service} successfully restarted for station {$station->name}");
        } else {
            Log::error("Failover: {$service} restart failed for station {$station->name}");
        }
    }

    /**
     * Run a health check on both services for a station.
     */
    public function healthCheck(Station $station): array
    {
        $icecastAlive = $this->icecastProcess->isRunning($station);
        $liquidsoapAlive = $this->liquidsoapProcess->isRunning($station);

        if ($station->is_active && !$icecastAlive) {
            $this->handleStreamCrash($station, 'icecast');
        }

        if ($station->is_active && !$liquidsoapAlive) {
            $this->handleStreamCrash($station, 'liquidsoap');
        }

        return [
            'station_id' => $station->id,
            'icecast' => $icecastAlive,
            'liquidsoap' => $liquidsoapAlive,
            'healthy' => $icecastAlive && $liquidsoapAlive,
        ];
    }
}
