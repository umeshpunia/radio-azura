<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Process;
use ZipArchive;

class BackupCommand extends Command
{
    protected $signature = 'radio:backup
        {--include-media : Include media files in backup (large)}
        {--dry-run : Show what would be backed up without creating archive}';

    protected $description = 'Create a timestamped backup of database, configs, and optionally media';

    public function handle(): int
    {
        $dryRun = $this->option('dry-run');
        $includeMedia = $this->option('include-media');
        $timestamp = now()->format('Y-m-d_His');
        $backupDir = storage_path('app/backups');
        $backupFile = "{$backupDir}/radio-azura-{$timestamp}.zip";

        if (!is_dir($backupDir)) {
            mkdir($backupDir, 0755, true);
        }

        $this->info($dryRun ? '[DRY RUN] Analyzing backup...' : 'Creating backup...');

        // 1. MySQL dump
        $dumpPath = storage_path("app/backups/db-{$timestamp}.sql");
        $this->line('  → Database dump...');
        if (!$dryRun) {
            $dbHost = config('database.connections.mysql.host');
            $dbPort = config('database.connections.mysql.port');
            $dbName = config('database.connections.mysql.database');
            $dbUser = config('database.connections.mysql.username');
            $dbPass = config('database.connections.mysql.password');

            $result = Process::run(
                "mysqldump -h {$dbHost} -P {$dbPort} -u {$dbUser} -p\"{$dbPass}\" {$dbName} > \"{$dumpPath}\""
            );

            if (!$result->successful() && !file_exists($dumpPath)) {
                $this->error('Database dump failed: ' . $result->errorOutput());
                return self::FAILURE;
            }
        }

        // 2. Collect files for archive
        $filesToBackup = [];

        // Station configs
        $configDir = storage_path('app/stations');
        if (is_dir($configDir)) {
            $this->collectFiles($configDir, $filesToBackup, 'stations/');
        }

        // .env
        $envPath = base_path('.env');
        if (file_exists($envPath)) {
            $filesToBackup[$envPath] = '.env';
        }

        // Media (optional)
        if ($includeMedia) {
            $mediaDir = storage_path('app/media');
            if (is_dir($mediaDir)) {
                $this->collectFiles($mediaDir, $filesToBackup, 'media/');
            }
        }

        $this->line("  → Files to archive: " . count($filesToBackup));

        if ($dryRun) {
            foreach ($filesToBackup as $path => $archiveName) {
                $this->line("    - {$archiveName}");
            }
            $this->info('[DRY RUN] Complete. No files written.');
            return self::SUCCESS;
        }

        // 3. Create ZIP
        $zip = new ZipArchive();
        if ($zip->open($backupFile, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            $this->error("Could not create ZIP at: {$backupFile}");
            return self::FAILURE;
        }

        // Add DB dump
        if (file_exists($dumpPath)) {
            $zip->addFile($dumpPath, "db-{$timestamp}.sql");
        }

        foreach ($filesToBackup as $path => $archiveName) {
            $zip->addFile($path, $archiveName);
        }

        $zip->close();

        // Cleanup SQL dump
        if (file_exists($dumpPath)) {
            unlink($dumpPath);
        }

        $size = round(filesize($backupFile) / 1048576, 2);
        $this->info("Backup created: {$backupFile} ({$size} MB)");
        return self::SUCCESS;
    }

    private function collectFiles(string $dir, array &$collection, string $prefix): void
    {
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($dir, \RecursiveDirectoryIterator::SKIP_DOTS)
        );

        foreach ($iterator as $file) {
            if ($file->isFile()) {
                $relativePath = $prefix . ltrim(str_replace($dir, '', $file->getPathname()), '/\\');
                $collection[$file->getPathname()] = $relativePath;
            }
        }
    }
}
