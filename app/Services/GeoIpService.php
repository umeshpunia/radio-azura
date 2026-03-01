<?php

namespace App\Services;

class GeoIpService
{
    private static ?string $dbPath = null;

    public static function setDbPath(string $path): void
    {
        static::$dbPath = $path;
    }

    /**
     * Lookup geographic data for an IP address using MaxMind GeoLite2 database.
     */
    public static function lookup(string $ip): array
    {
        $default = ['country' => null, 'city' => null, 'latitude' => null, 'longitude' => null];

        // Skip private/local IPs
        if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
            return $default;
        }

        $dbPath = static::$dbPath ?? storage_path('app/geoip/GeoLite2-City.mmdb');

        if (!file_exists($dbPath)) {
            return $default;
        }

        try {
            // Using MaxMind's Reader directly if geoip2/geoip2 package is installed
            if (class_exists(\GeoIp2\Database\Reader::class)) {
                $reader = new \GeoIp2\Database\Reader($dbPath);
                $record = $reader->city($ip);

                return [
                    'country' => $record->country->isoCode,
                    'city' => $record->city->name,
                    'latitude' => $record->location->latitude,
                    'longitude' => $record->location->longitude,
                ];
            }

            // Fallback: use shell command if maxminddb extension is available
            if (function_exists('maxminddb_open')) {
                $db = maxminddb_open($dbPath);
                $result = maxminddb_get($db, $ip);
                maxminddb_close($db);

                if ($result) {
                    return [
                        'country' => $result['country']['iso_code'] ?? null,
                        'city' => $result['city']['names']['en'] ?? null,
                        'latitude' => $result['location']['latitude'] ?? null,
                        'longitude' => $result['location']['longitude'] ?? null,
                    ];
                }
            }
        } catch (\Throwable $e) {
            // Silently fail for invalid IPs or DB issues
        }

        return $default;
    }
}
