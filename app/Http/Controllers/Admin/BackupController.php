<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class BackupController extends Controller
{
    private string $backupDir = 'backups';

    public function index(): JsonResponse
    {
        $disk = Storage::disk('local');
        $files = $disk->files($this->backupDir);

        $backups = collect($files)
            ->filter(fn($f) => str_ends_with($f, '.sql') || str_ends_with($f, '.zip'))
            ->map(fn($f) => [
                'name' => basename($f),
                'path' => $f,
                'size' => $disk->size($f),
                'size_human' => $this->humanSize($disk->size($f)),
                'created_at' => date('Y-m-d H:i:s', $disk->lastModified($f)),
            ])
            ->sortByDesc('created_at')
            ->values();

        return response()->json(['data' => $backups]);
    }

    public function create(Request $request): JsonResponse
    {
        $disk = Storage::disk('local');
        if (!$disk->exists($this->backupDir)) {
            $disk->makeDirectory($this->backupDir);
        }

        $timestamp = now()->format('Y-m-d_His');
        $dbFile = "{$this->backupDir}/db_backup_{$timestamp}.sql";

        // Database dump
        $dbConfig = config('database.connections.' . config('database.default'));
        $host = $dbConfig['host'];
        $port = $dbConfig['port'] ?? 3306;
        $database = $dbConfig['database'];
        $username = $dbConfig['username'];
        $password = $dbConfig['password'];
        $outputPath = storage_path("app/{$dbFile}");

        $command = sprintf(
            'mysqldump --host=%s --port=%s --user=%s --password=%s %s > %s 2>&1',
            escapeshellarg($host),
            escapeshellarg((string) $port),
            escapeshellarg($username),
            escapeshellarg($password),
            escapeshellarg($database),
            escapeshellarg($outputPath)
        );

        exec($command, $output, $exitCode);

        if ($exitCode !== 0) {
            // Fallback: use Laravel's schema dumper for basic export
            try {
                $tables = \DB::select('SHOW TABLES');
                $sql = "-- Radio Azura Database Backup\n-- Generated: {$timestamp}\n-- Database: {$database}\n\n";

                foreach ($tables as $table) {
                    $tableName = array_values((array) $table)[0];
                    $createStmt = \DB::select("SHOW CREATE TABLE `{$tableName}`");
                    $sql .= $createStmt[0]->{'Create Table'} . ";\n\n";

                    $rows = \DB::table($tableName)->get();
                    foreach ($rows as $row) {
                        $values = collect((array) $row)->map(fn($v) => $v === null ? 'NULL' : "'" . addslashes((string) $v) . "'")->implode(', ');
                        $sql .= "INSERT INTO `{$tableName}` VALUES ({$values});\n";
                    }
                    $sql .= "\n";
                }

                $disk->put($dbFile, $sql);
            } catch (\Throwable $e) {
                return response()->json(['message' => 'Backup failed: ' . $e->getMessage()], 500);
            }
        }

        $size = $disk->size($dbFile);

        return response()->json([
            'message' => 'Backup created successfully.',
            'backup' => [
                'name' => basename($dbFile),
                'path' => $dbFile,
                'size_human' => $this->humanSize($size),
                'created_at' => now()->format('Y-m-d H:i:s'),
            ],
        ], 201);
    }

    public function download(Request $request): BinaryFileResponse
    {
        $request->validate(['file' => 'required|string']);
        $path = storage_path('app/' . $request->file);

        if (!file_exists($path)) abort(404, 'Backup not found.');

        return response()->download($path);
    }

    public function destroy(Request $request): JsonResponse
    {
        $request->validate(['file' => 'required|string']);
        Storage::disk('local')->delete($request->file);

        return response()->json(['message' => 'Backup deleted.']);
    }

    private function humanSize(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $i = 0;
        while ($bytes >= 1024 && $i < count($units) - 1) { $bytes /= 1024; $i++; }
        return round($bytes, 2) . ' ' . $units[$i];
    }
}
