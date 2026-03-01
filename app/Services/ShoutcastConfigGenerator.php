<?php

namespace App\Services;

use App\Models\Station;

class ShoutcastConfigGenerator
{
    public static function generate(Station $station): string
    {
        $mount = $station->defaultMount();
        $port = ($mount->port ?? 8000) + 1; // Offset from Icecast to avoid conflict

        $config = "; Shoutcast DNAS v2 Configuration\n";
        $config .= "; Auto-generated for station: {$station->name}\n\n";

        $config .= "portbase={$port}\n";
        $config .= "maxuser=" . ($station->max_listeners ?: 500) . "\n";
        $config .= "password=" . ($station->source_password ?: 'changeme') . "\n";
        $config .= "adminpassword=" . ($station->source_password ?: 'admin') . "\n\n";

        $config .= "; Stream Configuration\n";
        $config .= "streamid=1\n";
        $config .= "streampath=/stream\n";

        $format = $station->format ?? 'mp3';
        $bitrate = $station->bitrate ?? 128;
        $config .= "codec=" . ($format === 'ogg' ? '1' : '0') . "\n";
        $config .= "bitrate={$bitrate}\n\n";

        $config .= "; Logging\n";
        $config .= "logfile=" . storage_path("logs/shoutcast_{$station->id}.log") . "\n";
        $config .= "w3clog=" . storage_path("logs/shoutcast_{$station->id}_w3c.log") . "\n";
        $config .= "screenlog=0\n";

        if ($station->fallback_mount) {
            $config .= "\n; Fallback\n";
            $config .= "backupfile=" . $station->fallback_mount . "\n";
        }

        return $config;
    }

    public static function configPath(Station $station): string
    {
        $path = storage_path("app/shoutcast/{$station->id}");
        if (!is_dir($path)) mkdir($path, 0755, true);
        return "{$path}/sc_serv.conf";
    }

    public static function writeConfig(Station $station): string
    {
        $path = static::configPath($station);
        file_put_contents($path, static::generate($station));
        return $path;
    }
}
