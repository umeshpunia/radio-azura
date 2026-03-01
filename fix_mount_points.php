<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Station;
use App\Models\MountPoint;
use Illuminate\Support\Str;

$stations = Station::all();
$fixedCount = 0;

foreach ($stations as $station) {
    if (!$station->source_password) {
        $station->update([
            'source_password' => Str::random(16)
        ]);
    }

    $existingMount = $station->mountPoints()->where('is_default', true)->first();
    
    if (!$existingMount) {
        do {
            $mountPath = '/' . strtolower(Str::random(5));
        } while (MountPoint::where('path', $mountPath)->exists());

        $station->mountPoints()->create([
            'path' => $mountPath,
            'status' => 'assigned',
            'format' => 'mp3',
            'bitrate' => 128,
            'is_default' => true,
            'max_listeners' => $station->max_listeners ?? 100,
            'source_password' => $station->source_password,
            'is_active' => true,
        ]);
        $fixedCount++;
        echo "Created mount point for station {$station->name}: {$mountPath}\n";
    }
}

echo "Successfully retroactively fixed {$fixedCount} stations.\n";
