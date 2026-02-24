<?php

namespace App\Http\Controllers\Admin;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\File;

class LogViewerController extends Controller
{
    /**
     * Return available log channels and their files.
     */
    public function index(): JsonResponse
    {
        $logDir = storage_path('logs');
        $files = collect(File::files($logDir))
            ->map(fn($file) => [
                'name' => $file->getFilename(),
                'size' => $file->getSize(),
                'modified' => date('Y-m-d H:i:s', $file->getMTime()),
                'channel' => $this->detectChannel($file->getFilename()),
            ])
            ->sortByDesc('modified')
            ->values();

        return response()->json(['data' => $files]);
    }

    /**
     * Read and paginate a specific log file.
     */
    public function show(Request $request): JsonResponse
    {
        $filename = $request->query('file');

        if (!$filename || !preg_match('/^[a-zA-Z0-9\-_.]+\.log$/', $filename)) {
            return response()->json(['error' => 'Invalid filename'], 400);
        }

        $path = storage_path("logs/{$filename}");

        if (!file_exists($path)) {
            return response()->json(['error' => 'File not found'], 404);
        }

        $level = $request->query('level');
        $perPage = min((int) $request->query('per_page', 100), 500);

        $lines = collect(file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES))
            ->reverse()
            ->values();

        // Filter by level if specified
        if ($level) {
            $level = strtoupper($level);
            $lines = $lines->filter(fn($line) => str_contains(strtoupper($line), ".{$level}:") || str_contains(strtoupper($line), "[{$level}]"));
        }

        $total = $lines->count();
        $page = max(1, (int) $request->query('page', 1));
        $entries = $lines->forPage($page, $perPage)->values();

        return response()->json([
            'data' => $entries,
            'meta' => [
                'total' => $total,
                'page' => $page,
                'per_page' => $perPage,
                'last_page' => max(1, (int) ceil($total / $perPage)),
            ],
        ]);
    }

    private function detectChannel(string $filename): string
    {
        if (str_starts_with($filename, 'streaming')) return 'streaming';
        if (str_starts_with($filename, 'security')) return 'security';
        if (str_starts_with($filename, 'audit')) return 'audit';
        if (str_starts_with($filename, 'laravel')) return 'application';
        return 'other';
    }
}
