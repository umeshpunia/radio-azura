<?php

namespace App\Services;

use App\Models\Station;
use App\Models\ListenerSession;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ListenerTrackingService
{
    /**
     * Sync listener data from Icecast stats XML endpoint.
     */
    public function syncFromIcecast(Station $station): int
    {
        $host = env('ICECAST_HOST', '127.0.0.1');
        $port = env('ICECAST_PORT', 8000);
        $adminUser = env('ICECAST_ADMIN_USER', 'admin');
        $adminPassword = env('ICECAST_ADMIN_PASSWORD', 'hackme');

        try {
            $response = Http::withBasicAuth($adminUser, $adminPassword)
                ->timeout(5)
                ->get("http://{$host}:{$port}/admin/stats");

            if (!$response->successful()) {
                Log::warning("Failed to fetch Icecast stats for station {$station->id}");
                return 0;
            }

            $xml = simplexml_load_string($response->body());
            if (!$xml) {
                return 0;
            }

            $synced = 0;
            foreach ($xml->source as $source) {
                $mountPath = (string) $source['mount'];
                $mount = $station->mountPoints()->where('path', $mountPath)->first();

                if (!$mount || !isset($source->listener)) {
                    continue;
                }

                foreach ($source->listener as $listener) {
                    $ip = (string) ($listener->IP ?? '');
                    $userAgent = (string) ($listener->UserAgent ?? '');

                    if (!$ip) continue;

                    ListenerSession::updateOrCreate(
                        [
                            'station_id' => $station->id,
                            'mount_point_id' => $mount->id,
                            'ip_address' => $ip,
                            'disconnected_at' => null,
                        ],
                        [
                            'user_agent' => $userAgent,
                            'connected_at' => now(),
                        ]
                    );
                    $synced++;
                }
            }

            return $synced;
        } catch (\Exception $e) {
            Log::error("Icecast stats sync failed for station {$station->id}: " . $e->getMessage());
            return 0;
        }
    }

    /**
     * Get current listener count for a station.
     */
    public function getCurrentListeners(Station $station): int
    {
        return ListenerSession::forStation($station->id)->active()->count();
    }

    /**
     * Get bandwidth usage for a station over a period.
     */
    public function getBandwidthUsage(Station $station, string $period = '24h'): int
    {
        $since = match ($period) {
            '1h' => now()->subHour(),
            '24h' => now()->subDay(),
            '7d' => now()->subWeek(),
            '30d' => now()->subMonth(),
            default => now()->subDay(),
        };

        return (int) ListenerSession::forStation($station->id)
            ->where('connected_at', '>=', $since)
            ->sum('bytes_transferred');
    }

    /**
     * Close stale sessions (listeners that Icecast reports as disconnected).
     */
    public function closeStaleSession(string $stationId, string $ip): void
    {
        ListenerSession::where('station_id', $stationId)
            ->where('ip_address', $ip)
            ->whereNull('disconnected_at')
            ->update(['disconnected_at' => now()]);
    }
}
