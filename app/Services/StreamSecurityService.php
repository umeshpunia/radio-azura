<?php

namespace App\Services;

use App\Models\Station;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class StreamSecurityService
{
    public function __construct(
        private IcecastConfigGenerator $icecastConfig,
        private IcecastProcessManager $icecastProcess,
    ) {}

    /**
     * Generate and rotate the stream key for a station.
     */
    public function rotateStreamKey(Station $station): string
    {
        $newKey = Str::random(32);

        $station->update([
            'stream_key' => $newKey,
            'source_password' => $newKey,
            'stream_key_rotated_at' => now(),
        ]);

        // Regenerate config and reload
        $this->icecastConfig->saveConfig($station);
        $this->icecastProcess->reload($station);

        Log::info("Stream key rotated for station {$station->id}");

        return $newKey;
    }

    /**
     * Validate that a source IP is allowed.
     */
    public function validateSourceIp(Station $station, string $ip): bool
    {
        $allowed = $station->allowed_source_ips;

        if (empty($allowed)) {
            return true; // No restriction
        }

        return in_array($ip, $allowed, true);
    }

    /**
     * Check if a country is geo-blocked.
     */
    public function isGeoBlocked(Station $station, string $countryCode): bool
    {
        $blocked = $station->geo_block_countries;

        if (empty($blocked)) {
            return false;
        }

        return in_array(strtoupper($countryCode), array_map('strtoupper', $blocked), true);
    }

    /**
     * Generate a time-limited tokenized listener URL.
     */
    public function generateTokenizedListenerUrl(Station $station, string $mountPath, int $ttlMinutes = 60): string
    {
        $expires = now()->addMinutes($ttlMinutes)->timestamp;
        $token = hash_hmac('sha256', "{$station->id}:{$mountPath}:{$expires}", config('app.key'));

        $host = env('ICECAST_HOST', '127.0.0.1');
        $port = env('ICECAST_PORT', 8000);

        return "http://{$host}:{$port}{$mountPath}?token={$token}&expires={$expires}";
    }
}
