<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Station;
use App\Models\SongHistory;
use Illuminate\Http\Request;

class NowPlayingController extends Controller
{
    /**
     * Get the currently playing track and recent history for a station.
     */
    public function show(Station $station)
    {
        if (!$station->is_active) {
            abort(404, 'Station is offline.');
        }

        // 1. Get current playing track from history (most recent)
        $currentTrack = SongHistory::where('station_id', $station->id)
            ->with('media')
            ->orderByDesc('played_at')
            ->first();

        // 2. Get previous 5 tracks
        $historyTracks = SongHistory::where('station_id', $station->id)
            ->with('media')
            ->orderByDesc('played_at')
            ->skip(1) // Skip the currently playing one
            ->take(5)
            ->get();

        // 3. Count concurrent listeners based on active heartbeats (updated within 30s)
        $listenerCount = \App\Models\ListenerSession::where('station_id', $station->id)
            ->whereNull('ended_at')
            ->where('updated_at', '>=', now()->subSeconds(30))
            ->count();

        return response()->json([
            'station' => [
                'id' => $station->id,
                'name' => $station->name,
                'description' => $station->description,
                'cover_art_url' => $station->cover_art_url,
            ],
            'now_playing' => $currentTrack ? [
                'id' => $currentTrack->id,
                'title' => $currentTrack->title,
                'artist' => $currentTrack->artist,
                'album' => $currentTrack->media ? $currentTrack->media->album : null,
                'cover_art_url' => $currentTrack->media ? $currentTrack->media->cover_art_url : $station->cover_art_url,
                'duration' => $currentTrack->media ? $currentTrack->media->duration : 0,
                'played_at' => $currentTrack->played_at,
            ] : null,
            'history' => $historyTracks->map(function ($track) use ($station) {
                return [
                    'id' => $track->id,
                    'title' => $track->title,
                    'artist' => $track->artist,
                    'album' => $track->media ? $track->media->album : null,
                    'cover_art_url' => $track->media ? $track->media->cover_art_url : $station->cover_art_url,
                    'played_at' => $track->played_at,
                ];
            }),
            'listeners' => [
                'current' => $listenerCount,
            ]
        ]);
    }
}
