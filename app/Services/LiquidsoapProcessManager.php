<?php

namespace App\Services;

use App\Models\Station;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Process;

class LiquidsoapProcessManager
{
    private LiquidsoapConfigGenerator $configGenerator;

    public function __construct(LiquidsoapConfigGenerator $configGenerator)
    {
        $this->configGenerator = $configGenerator;
    }

    /**
     * Start the Liquidsoap process for a station.
     */
    public function start(Station $station): bool
    {
        if ($this->isRunning($station)) {
            Log::info("Liquidsoap already running for station {$station->id} (PID: {$station->liquidsoap_pid})");
            return true;
        }

        // Generate and save config
        $this->configGenerator->saveConfig($station);
        $configPath = storage_path("app/stations/{$station->id}/config/liquidsoap.liq");

        if (!file_exists($configPath)) {
            Log::error("Liquidsoap config not found at: {$configPath}");
            return false;
        }

        // Check if Liquidsoap is installed
        $liquidsoap = $this->findLiquidsoapBinary();
        if (!$liquidsoap) {
            Log::warning("Liquidsoap binary not found. Cannot start station {$station->id}.");
            return false;
        }

        try {
            $result = Process::start("{$liquidsoap} {$configPath}");
            $pid = $result->id();

            $station->update(['liquidsoap_pid' => $pid]);

            Log::info("Liquidsoap started for station {$station->id} with PID {$pid}");
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to start Liquidsoap for station {$station->id}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Stop the Liquidsoap process for a station.
     */
    public function stop(Station $station): bool
    {
        if (!$station->liquidsoap_pid) {
            return true;
        }

        $pid = $station->liquidsoap_pid;

        try {
            if ($this->isProcessAlive($pid)) {
                // Send SIGTERM for graceful shutdown
                if (PHP_OS_FAMILY === 'Windows') {
                    Process::run("taskkill /PID {$pid} /T /F");
                } else {
                    Process::run("kill -TERM {$pid}");

                    // Wait briefly, then force kill if needed
                    usleep(500000); // 500ms
                    if ($this->isProcessAlive($pid)) {
                        Process::run("kill -9 {$pid}");
                    }
                }
            }

            $station->update(['liquidsoap_pid' => null]);
            Log::info("Liquidsoap stopped for station {$station->id} (was PID {$pid})");
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to stop Liquidsoap for station {$station->id}: " . $e->getMessage());
            $station->update(['liquidsoap_pid' => null]);
            return false;
        }
    }

    /**
     * Restart the Liquidsoap process (graceful stop + start).
     */
    public function restart(Station $station): bool
    {
        $this->stop($station);
        usleep(1000000); // 1 second delay
        return $this->start($station);
    }

    /**
     * Check if the Liquidsoap process is running for a station.
     */
    public function isRunning(Station $station): bool
    {
        if (!$station->liquidsoap_pid) {
            return false;
        }

        return $this->isProcessAlive($station->liquidsoap_pid);
    }

    /**
     * Get status information for a station's Liquidsoap process.
     */
    public function status(Station $station): array
    {
        $running = $this->isRunning($station);

        // Clean up stale PID if process is dead
        if (!$running && $station->liquidsoap_pid) {
            $station->update(['liquidsoap_pid' => null]);
        }

        return [
            'running' => $running,
            'pid' => $running ? $station->liquidsoap_pid : null,
            'station_id' => $station->id,
            'station_name' => $station->name,
        ];
    }

    /**
     * Clean up zombie processes across all stations.
     */
    public function cleanupZombies(): int
    {
        $cleaned = 0;
        $stations = Station::whereNotNull('liquidsoap_pid')->get();

        foreach ($stations as $station) {
            if (!$this->isProcessAlive($station->liquidsoap_pid)) {
                $station->update(['liquidsoap_pid' => null]);
                $cleaned++;
                Log::info("Cleaned up zombie PID {$station->liquidsoap_pid} for station {$station->id}");
            }
        }

        return $cleaned;
    }

    /**
     * Check if a process is alive by PID.
     */
    private function isProcessAlive(int $pid): bool
    {
        try {
            if (PHP_OS_FAMILY === 'Windows') {
                $result = Process::run("tasklist /FI \"PID eq {$pid}\" /NH");
                return str_contains($result->output(), (string) $pid);
            } else {
                $result = Process::run("kill -0 {$pid} 2>/dev/null");
                return $result->successful();
            }
        } catch (\Exception $e) {
            return false;
        }
    }

    /**
     * Find the Liquidsoap binary path.
     */
    private function findLiquidsoapBinary(): ?string
    {
        $paths = [
            '/usr/bin/liquidsoap',
            '/usr/local/bin/liquidsoap',
            '/opt/liquidsoap/bin/liquidsoap',
        ];

        foreach ($paths as $path) {
            if (file_exists($path) && is_executable($path)) {
                return $path;
            }
        }

        // Try system PATH
        try {
            $result = Process::run('which liquidsoap 2>/dev/null || where liquidsoap 2>nul');
            $binary = trim($result->output());
            return !empty($binary) ? $binary : null;
        } catch (\Exception $e) {
            return null;
        }
    }
}
