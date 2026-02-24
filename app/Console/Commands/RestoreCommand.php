<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Process;
use ZipArchive;

class RestoreCommand extends Command
{
    protected $signature = 'radio:restore {backup_file : Path to the backup ZIP file}';
    protected $description = 'Restore from a Radio Azura backup ZIP (database + configs)';

    public function handle(): int
    {
        $backupFile = $this->argument('backup_file');

        if (!file_exists($backupFile)) {
            $this->error("Backup file not found: {$backupFile}");
            return self::FAILURE;
        }

        if (!$this->confirm('This will overwrite the current database and station configs. Continue?')) {
            $this->info('Restore cancelled.');
            return self::SUCCESS;
        }

        $zip = new ZipArchive();
        if ($zip->open($backupFile) !== true) {
            $this->error('Could not open backup archive.');
            return self::FAILURE;
        }

        $tempDir = storage_path('app/restore-' . now()->format('YmdHis'));
        mkdir($tempDir, 0755, true);
        $zip->extractTo($tempDir);
        $zip->close();

        $this->info('Extracted backup to temp directory.');

        // 1. Restore database
        $sqlFiles = glob("{$tempDir}/db-*.sql");
        if (!empty($sqlFiles)) {
            $sqlFile = $sqlFiles[0];
            $this->line('  → Restoring database...');

            $dbHost = config('database.connections.mysql.host');
            $dbPort = config('database.connections.mysql.port');
            $dbName = config('database.connections.mysql.database');
            $dbUser = config('database.connections.mysql.username');
            $dbPass = config('database.connections.mysql.password');

            $result = Process::run(
                "mysql -h {$dbHost} -P {$dbPort} -u {$dbUser} -p\"{$dbPass}\" {$dbName} < \"{$sqlFile}\""
            );

            if (!$result->successful()) {
                $this->warn('Database restore may have issues: ' . $result->errorOutput());
            } else {
                $this->line('  ✓ Database restored.');
            }
        }

        // 2. Restore station configs
        $stationsDir = "{$tempDir}/stations";
        if (is_dir($stationsDir)) {
            $this->line('  → Restoring station configs...');
            $targetDir = storage_path('app/stations');
            $this->copyDirectory($stationsDir, $targetDir);
            $this->line('  ✓ Station configs restored.');
        }

        // 3. Restore .env if present
        $envFile = "{$tempDir}/.env";
        if (file_exists($envFile)) {
            $this->line('  → Restoring .env...');
            copy($envFile, base_path('.env'));
            $this->line('  ✓ .env restored.');
        }

        // 4. Restore media if present
        $mediaDir = "{$tempDir}/media";
        if (is_dir($mediaDir)) {
            $this->line('  → Restoring media files...');
            $this->copyDirectory($mediaDir, storage_path('app/media'));
            $this->line('  ✓ Media restored.');
        }

        // Cleanup temp dir
        $this->deleteDirectory($tempDir);

        $this->info('Restore complete. Run `php artisan optimize:clear` to clear caches.');
        return self::SUCCESS;
    }

    private function copyDirectory(string $src, string $dst): void
    {
        if (!is_dir($dst)) {
            mkdir($dst, 0755, true);
        }

        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($src, \RecursiveDirectoryIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::SELF_FIRST
        );

        foreach ($iterator as $item) {
            $target = $dst . DIRECTORY_SEPARATOR . $iterator->getSubPathname();
            if ($item->isDir()) {
                if (!is_dir($target)) mkdir($target, 0755, true);
            } else {
                copy($item->getPathname(), $target);
            }
        }
    }

    private function deleteDirectory(string $dir): void
    {
        if (!is_dir($dir)) return;
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \RecursiveDirectoryIterator::SKIP_DOTS),
            \RecursiveIteratorIterator::CHILD_FIRST
        );
        foreach ($iterator as $item) {
            $item->isDir() ? rmdir($item->getPathname()) : unlink($item->getPathname());
        }
        rmdir($dir);
    }
}
