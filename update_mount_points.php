<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\MountPoint;
use Illuminate\Support\Str;

$mountPoints = MountPoint::all();
$fixedCount = 0;

foreach ($mountPoints as $mount) {
    // If the path is not exactly 6 characters (e.g. "/abcde")
    if (strlen($mount->path) > 6 || str_contains($mount->path, 'live_')) {
        
        do {
            $newPath = '/' . strtolower(Str::random(5));
        } while (MountPoint::where('path', $newPath)->exists());

        $oldPath = $mount->path;
        $mount->update([
            'path' => $newPath
        ]);
        
        // Ensure source_password exists
        if (!$mount->source_password) {
            $mount->update([
                'source_password' => Str::random(16)
            ]);
        }

        $fixedCount++;
        echo "Updated mount point from {$oldPath} to {$newPath}\n";
    }
}

echo "Successfully updated {$fixedCount} mount points.\n";
