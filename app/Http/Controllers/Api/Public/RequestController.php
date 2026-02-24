<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Station;
use App\Models\Media;
use App\Models\SongRequest;
use Illuminate\Http\Request;
use Carbon\Carbon;

class RequestController extends Controller
{
    /**
     * Search available media in a station for requesting.
     */
    public function search(Request $request, Station $station)
    {
        if (!$station->is_active) {
            return response()->json(['error' => 'Station is offline'], 400);
        }

        $query = $request->input('q');
        
        if (empty($query) || strlen($query) < 2) {
            return response()->json(['data' => []]);
        }

        // Only search media that belong to playlists (so they are actually intended for rotation)
        $media = $station->media()
            ->whereHas('playlists')
            ->where(function($q) use ($query) {
                $q->where('title', 'like', "%{$query}%")
                  ->orWhere('artist', 'like', "%{$query}%");
            })
            ->limit(10)
            ->get(['id', 'title', 'artist', 'album', 'cover_art_url']);

        return response()->json(['data' => $media]);
    }

    /**
     * Submit a song request.
     */
    public function store(Request $request, Station $station)
    {
        if (!$station->is_active) {
            return response()->json(['error' => 'Station is offline'], 400);
        }

        $validated = $request->validate([
            'media_id' => 'required|uuid|exists:media,id'
        ]);

        $ip = $request->ip();

        // 1. IP Rate Limiting (Max requested 1 time per 30 minutes per IP)
        $recentRequest = SongRequest::where('station_id', $station->id)
            ->where('listener_ip', $ip)
            ->where('created_at', '>=', now()->subMinutes(30))
            ->exists();

        if ($recentRequest) {
            return response()->json(['error' => 'You must wait 30 minutes between requests.'], 429);
        }

        // 2. Song Rate Limiting (Has this specific song been requested too recently?)
        $recentSongRequest = SongRequest::where('station_id', $station->id)
            ->where('media_id', $validated['media_id'])
            ->where('created_at', '>=', now()->subMinutes(60))
            ->exists();
            
        if ($recentSongRequest) {
             return response()->json(['error' => 'This track was requested too recently. Please pick another.'], 429);
        }

        // Create the request
        $songRequest = SongRequest::create([
            'station_id' => $station->id,
            'media_id' => $validated['media_id'],
            'listener_ip' => $ip,
            'status' => 'pending'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Request submitted successfully! It will play soon.',
            'request_id' => $songRequest->id
        ]);
    }
}
