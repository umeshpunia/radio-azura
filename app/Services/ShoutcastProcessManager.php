<?php

namespace App\Services;

use App\Models\Station;
use Illuminate\Support\Facades\Process;

class ShoutcastProcessManager
{
    public static function start(Station $station): array
    {
        $configPath = ShoutcastConfigGenerator::writeConfig($station);
        $binaryPath = config('services.shoutcast.binary_path', '/usr/local/bin/sc_serv');

        if (!file_exists($binaryPath)) {
            return ['success' => false, 'message' => 'Shoutcast DNAS binary not found at: ' . $binaryPath];
        }

        $pidFile = storage_path("app/shoutcast/{$station->id}/sc_serv.pid");
        $result = Process::start("{$binaryPath} {$configPath} &");

        return ['success' => true, 'message' => 'Shoutcast DNAS started.', 'pid_file' => $pidFile];
    }

    public static function stop(Station $station): array
    {
        $pidFile = storage_path("app/shoutcast/{$station->id}/sc_serv.pid");

        if (file_exists($pidFile)) {
            $pid = trim(file_get_contents($pidFile));
            if ($pid) {
                if (PHP_OS_FAMILY === 'Windows') {
                    exec("taskkill /PID {$pid} /F 2>&1");
                } else {
                    exec("kill {$pid} 2>&1");
                }
                @unlink($pidFile);
            }
        }

        return ['success' => true, 'message' => 'Shoutcast DNAS stopped.'];
    }

    public static function restart(Station $station): array
    {
        static::stop($station);
        sleep(1);
        return static::start($station);
    }

    public static function isRunning(Station $station): bool
    {
        $pidFile = storage_path("app/shoutcast/{$station->id}/sc_serv.pid");
        if (!file_exists($pidFile)) return false;

        $pid = trim(file_get_contents($pidFile));
        if (!$pid) return false;

        if (PHP_OS_FAMILY === 'Windows') {
            exec("tasklist /FI \"PID eq {$pid}\" 2>&1", $output);
            return count($output) > 1;
        }

        return file_exists("/proc/{$pid}");
    }
}
