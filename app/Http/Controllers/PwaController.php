<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

class PwaController extends Controller
{
    public function manifest(): JsonResponse
    {
        $appName = config('app.name', 'Radio Azura');
        return response()->json([
            'name' => $appName,
            'short_name' => $appName,
            'description' => 'Web Radio Management Suite',
            'start_url' => '/',
            'display' => 'standalone',
            'background_color' => '#0f0f23',
            'theme_color' => '#6366f1',
            'orientation' => 'portrait-primary',
            'icons' => [
                ['src' => '/logo.png', 'sizes' => '192x192', 'type' => 'image/png'],
                ['src' => '/logo.png', 'sizes' => '512x512', 'type' => 'image/png'],
            ],
        ])->header('Content-Type', 'application/manifest+json');
    }
}
