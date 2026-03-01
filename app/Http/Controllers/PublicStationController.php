<?php

namespace App\Http\Controllers;

use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PublicStationController extends Controller
{
    public function show($stationId)
    {
        $station = Station::with('mountPoints')->where('id', $stationId)->where('is_active', true)->firstOrFail();

        // Pass sanitized public data to the frontend
        return Inertia::render('Public/Profile', [
            'station' => [
                'id' => $station->id,
                'name' => $station->name,
                'description' => $station->description,
                'cover_art_url' => $station->cover_art_url, // if exists
                'stream_url' => $station->mountPoints->where('is_default', true)->first()?->stream_url ?? config('app.url') . ":8000/radio_{$station->id}.mp3",
            ]
        ]);
    }

    public function embed($stationId)
    {
        $station = Station::with('mountPoints')->where('id', $stationId)->where('is_active', true)->firstOrFail();

        return Inertia::render('Public/Embed', [
            'station' => [
                'id' => $station->id,
                'name' => $station->name,
                'description' => $station->description,
                'cover_art_url' => $station->cover_art_url,
                'stream_url' => $station->mountPoints->where('is_default', true)->first()?->stream_url ?? config('app.url') . ":8000/radio_{$station->id}.mp3",
            ]
        ]);
    }
}
