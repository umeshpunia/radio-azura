<?php

namespace App\Console\Commands;

use App\Models\Station;
use App\Services\FailoverService;
use Illuminate\Console\Command;

class SupervisorHealthCommand extends Command
{
    protected $signature = 'radio:supervisor-health';
    protected $description = 'Check health of all active station services and auto-restart crashed ones';

    public function handle(FailoverService $failover): int
    {
        $stations = Station::where('is_active', true)->get();

        if ($stations->isEmpty()) {
            $this->info('No active stations to check.');
            return self::SUCCESS;
        }

        $this->info("Checking {$stations->count()} active station(s)...");
        $unhealthy = 0;

        foreach ($stations as $station) {
            $health = $failover->healthCheck($station);

            if ($health['healthy']) {
                $this->line("  ✓ {$station->name} — healthy");
            } else {
                $unhealthy++;
                $this->warn("  ✗ {$station->name} — unhealthy (Icecast: " . ($health['icecast'] ? 'OK' : 'DOWN') . ', Liquidsoap: ' . ($health['liquidsoap'] ? 'OK' : 'DOWN') . ')');
            }
        }

        if ($unhealthy > 0) {
            $this->error("{$unhealthy} station(s) were unhealthy. Auto-restart attempted.");
            return self::FAILURE;
        }

        $this->info('All stations healthy.');
        return self::SUCCESS;
    }
}
