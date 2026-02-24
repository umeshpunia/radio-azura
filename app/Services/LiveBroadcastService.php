<?php

namespace App\Services;

use App\Models\Station;
use App\Models\DjAccount;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class LiveBroadcastService
{
    /**
     * Authenticate a DJ connecting via Liquidsoap input.harbor.
     */
    public function authenticateDj(Station $station, string $username, string $password): bool
    {
        $dj = DjAccount::where('station_id', $station->id)
            ->where('username', $username)
            ->where('is_active', true)
            ->first();

        if (!$dj) {
            Log::warning("DJ auth failed for station {$station->id}: unknown user '{$username}'");
            return false;
        }

        if (!Hash::check($password, $dj->password)) {
            Log::warning("DJ auth failed for station {$station->id}: bad password for '{$username}'");
            return false;
        }

        // Check IP restriction if set
        if ($dj->allowed_ip && request()->ip() !== $dj->allowed_ip) {
            Log::warning("DJ auth rejected for '{$username}': IP mismatch");
            return false;
        }

        return true;
    }

    /**
     * Handle DJ connection event.
     */
    public function onDjConnect(Station $station, string $username): void
    {
        $dj = DjAccount::where('station_id', $station->id)
            ->where('username', $username)
            ->first();

        if ($dj) {
            $dj->update(['last_connected_at' => now()]);
            Log::info("DJ '{$dj->display_name}' connected to station {$station->name}");
        }
    }

    /**
     * Handle DJ disconnection event — triggers Auto-DJ fallback.
     */
    public function onDjDisconnect(Station $station): void
    {
        Log::info("Live DJ disconnected from station {$station->name}, Auto-DJ will resume");
        // Liquidsoap's switch() handles the actual audio fallback automatically
    }

    /**
     * Get the currently active DJ for a station.
     */
    public function getActiveDj(Station $station): ?DjAccount
    {
        return DjAccount::where('station_id', $station->id)
            ->where('is_active', true)
            ->whereNotNull('last_connected_at')
            ->where('last_connected_at', '>=', now()->subMinutes(5))
            ->orderByDesc('last_connected_at')
            ->first();
    }
}
