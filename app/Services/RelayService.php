<?php

namespace App\Services;

use App\Models\MountPoint;
use App\Models\Station;
use Illuminate\Support\Facades\Log;

class RelayService
{
    public function __construct(
        private IcecastConfigGenerator $icecastConfig,
        private IcecastProcessManager $icecastProcess,
    ) {}

    /**
     * Configure a mount point as a relay of an upstream source.
     */
    public function configureRelay(MountPoint $mountPoint, string $upstreamUrl): bool
    {
        $mountPoint->update([
            'relay_url' => $upstreamUrl,
            'is_relay' => true,
            'is_active' => true,
        ]);

        // Regenerate Icecast config and reload
        $station = $mountPoint->station;
        $this->icecastConfig->saveConfig($station);
        $this->icecastProcess->reload($station);

        Log::info("Relay configured: {$mountPoint->path} → {$upstreamUrl}");
        return true;
    }

    /**
     * Remove relay configuration from a mount point.
     */
    public function removeRelay(MountPoint $mountPoint): bool
    {
        $mountPoint->update([
            'relay_url' => null,
            'is_relay' => false,
        ]);

        $station = $mountPoint->station;
        $this->icecastConfig->saveConfig($station);
        $this->icecastProcess->reload($station);

        Log::info("Relay removed from mount: {$mountPoint->path}");
        return true;
    }
}
