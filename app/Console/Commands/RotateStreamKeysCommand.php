<?php

namespace App\Console\Commands;

use App\Models\Station;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class RotateStreamKeysCommand extends Command
{
    protected $signature = 'radio:rotate-keys {--station= : Rotate keys for a specific station ID only}';
    protected $description = 'Rotate stream source passwords for all (or a specific) station';

    public function handle(): int
    {
        $stationId = $this->option('station');

        $query = Station::query();
        if ($stationId) {
            $query->where('id', $stationId);
        }

        $stations = $query->get();

        if ($stations->isEmpty()) {
            $this->warn('No stations found.');
            return self::SUCCESS;
        }

        foreach ($stations as $station) {
            $oldKey = $station->source_password;
            $newKey = Str::random(32);

            $station->update(['source_password' => $newKey]);

            Log::channel('security')->info("Stream key rotated for station {$station->name} (ID: {$station->id})");
            $this->line("  ✓ {$station->name} — key rotated");
        }

        $this->info("Rotated keys for {$stations->count()} station(s).");
        $this->warn('Note: DJs and encoders will need the new source password to reconnect.');

        return self::SUCCESS;
    }
}
