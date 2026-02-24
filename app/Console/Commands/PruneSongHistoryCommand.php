<?php

namespace App\Console\Commands;

use App\Models\SongHistory;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class PruneSongHistoryCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'radio:prune-history {--days=90 : The number of days to retain}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Prune song history records older than a specified number of days';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $days = (int) $this->option('days');
        
        $date = Carbon::now()->subDays($days);
        
        $this->info("Pruning song history older than {$date->toDateTimeString()}...");

        $deletedCount = SongHistory::where('played_at', '<', $date)->delete();

        $this->info("Successfully deleted {$deletedCount} old song history records.");
    }
}
