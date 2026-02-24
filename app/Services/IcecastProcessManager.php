<?php

namespace App\Services;

use App\Models\Station;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Process;

class IcecastProcessManager
{
    private IcecastConfigGenerator $configGenerator;

    public function __construct(IcecastConfigGenerator $configGenerator)
    {
        $this->configGenerator = $configGenerator;
    }

    /**
     * Start the Icecast process for a station.
     */
    public function start(Station $station): bool
    {
        if ($this->isRunning($station)) {
            Log::info("Icecast already running for station {$station->id} (PID: {$station->icecast_pid})");
            return true;
        }

        // Generate and save config
        $this->configGenerator->saveConfig($station);
        $configPath = storage_path("app/stations/{$station->id}/config/icecast.xml");

        if (!file_exists($configPath)) {
            Log::error("Icecast config not found at: {$configPath}");
            return false;
        }

        $binary = $this->findIcecastBinary();
        if (!$binary) {
            Log::warning("Icecast binary not found. Cannot start for station {$station->id}.");
            return false;
        }

        try {
            $result = Process::start("{$binary} -c {$configPath} -b");
            $pid = $result->id();

            $station->update(['icecast_pid' => $pid]);
            Log::info("Icecast started for station {$station->id} with PID {$pid}");
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to start Icecast for station {$station->id}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Stop the Icecast process for a station.
     */
    public function stop(Station $station): bool
    {
        if (!$station->icecast_pid) {
            return true;
        }

        $pid = $station->icecast_pid;

        try {
            if ($this->isProcessAlive($pid)) {
                if (PHP_OS_FAMILY === 'Windows') {
                    Process::run("taskkill /PID {$pid} /T /F");
                } else {
                    Process::run("kill -TERM {$pid}");
                    usleep(500000);
                    if ($this->isProcessAlive($pid)) {
                        Process::run("kill -9 {$pid}");
                    }
                }
            }

            $station->update(['icecast_pid' => null]);
            Log::info("Icecast stopped for station {$station->id} (was PID {$pid})");
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to stop Icecast for station {$station->id}: " . $e->getMessage());
            $station->update(['icecast_pid' => null]);
            return false;
        }
    }

    /**
     * Graceful reload — sends SIGHUP to Icecast to reload config without dropping listeners.
     */
    public function reload(Station $station): bool
    {
        if (!$this->isRunning($station)) {
            return $this->start($station);
        }

        $this->configGenerator->saveConfig($station);

        try {
            if (PHP_OS_FAMILY !== 'Windows') {
                Process::run("kill -HUP {$station->icecast_pid}");
                Log::info("Icecast config reloaded for station {$station->id} (SIGHUP to PID {$station->icecast_pid})");
                return true;
            } else {
                // Windows has no SIGHUP — full restart required
                return $this->restart($station);
            }
        } catch (\Exception $e) {
            Log::error("Failed to reload Icecast for station {$station->id}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Restart Icecast (stop + start).
     */
    public function restart(Station $station): bool
    {
        $this->stop($station);
        usleep(1000000);
        return $this->start($station);
    }

    /**
     * Check if Icecast is running.
     */
    public function isRunning(Station $station): bool
    {
        if (!$station->icecast_pid) {
            return false;
        }
        return $this->isProcessAlive($station->icecast_pid);
    }

    /**
     * Get status information.
     */
    public function status(Station $station): array
    {
        $running = $this->isRunning($station);

        if (!$running && $station->icecast_pid) {
            $station->update(['icecast_pid' => null]);
        }

        return [
            'running' => $running,
            'pid' => $running ? $station->icecast_pid : null,
            'station_id' => $station->id,
        ];
    }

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

    private function findIcecastBinary(): ?string
    {
        $paths = [
            '/usr/bin/icecast2',
            '/usr/bin/icecast',
            '/usr/local/bin/icecast',
        ];

        foreach ($paths as $path) {
            if (file_exists($path) && is_executable($path)) {
                return $path;
            }
        }

        try {
            $result = Process::run('which icecast2 2>/dev/null || which icecast 2>/dev/null');
            $binary = trim($result->output());
            return !empty($binary) ? $binary : null;
        } catch (\Exception $e) {
            return null;
        }
    }
}
