<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use App\Models\Media;
use App\Models\ListenerSession;

class CleanupCommand extends Command
{
    protected $signature = 'radio:cleanup {--dry-run : Show what would be cleaned without deleting}';
    protected $description = 'Clean up temp files, orphaned media, stale cache, and compact old analytics';

    public function handle(): int
    {
        $dryRun = $this->option('dry-run');
        $prefix = $dryRun ? '[DRY RUN] ' : '';

        $this->info("{$prefix}Starting Radio Azura cleanup...");

        // 1. Temp files cleanup
        $this->cleanTempFiles($prefix, $dryRun);

        // 2. Orphaned media detection
        $this->cleanOrphanedMedia($prefix, $dryRun);

        // 3. Old listener sessions compaction (> 30 days)
        $this->compactAnalytics($prefix, $dryRun);

        // 4. Old log rotation info
        $this->cleanOldLogs($prefix, $dryRun);

        $this->info("{$prefix}Cleanup complete.");
        return self::SUCCESS;
    }

    private function cleanTempFiles(string $prefix, bool $dryRun): void
    {
        $tempDirs = [
            storage_path('app/temp'),
            storage_path('framework/cache/data'),
        ];

        $count = 0;
        foreach ($tempDirs as $dir) {
            if (!is_dir($dir)) continue;
            $files = File::files($dir);
            foreach ($files as $file) {
                if ($file->getMTime() < now()->subDay()->timestamp) {
                    $count++;
                    if (!$dryRun) {
                        File::delete($file->getPathname());
                    }
                }
            }
        }
        $this->line("  {$prefix}Stale temp files: {$count}");
    }

    private function cleanOrphanedMedia(string $prefix, bool $dryRun): void
    {
        $orphaned = Media::whereNotNull('file_path')
            ->get()
            ->filter(function ($media) {
                return !Storage::disk($media->disk ?? 'local')->exists($media->file_path);
            });

        $count = $orphaned->count();
        $this->line("  {$prefix}Orphaned media records (file missing on disk): {$count}");

        if (!$dryRun && $count > 0) {
            Media::whereIn('id', $orphaned->pluck('id'))->update(['status' => 'missing']);
        }
    }

    private function compactAnalytics(string $prefix, bool $dryRun): void
    {
        $threshold = now()->subDays(30);
        $count = ListenerSession::where('created_at', '<', $threshold)->count();
        $this->line("  {$prefix}Old listener sessions (>30 days): {$count}");

        if (!$dryRun && $count > 0) {
            ListenerSession::where('created_at', '<', $threshold)->delete();
        }
    }

    private function cleanOldLogs(string $prefix, bool $dryRun): void
    {
        $logDir = storage_path('logs');
        $threshold = now()->subDays(30)->timestamp;
        $count = 0;

        if (is_dir($logDir)) {
            foreach (File::files($logDir) as $file) {
                if ($file->getMTime() < $threshold && $file->getExtension() === 'log') {
                    $count++;
                    if (!$dryRun) {
                        File::delete($file->getPathname());
                    }
                }
            }
        }
        $this->line("  {$prefix}Old log files (>30 days): {$count}");
    }
}
