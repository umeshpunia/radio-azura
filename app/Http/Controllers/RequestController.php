<?php

namespace App\Http\Controllers;

use App\Models\Station;
use App\Models\SongRequest;
use Illuminate\Http\Request;

class RequestController extends Controller
{
    /**
     * Display a paginated list of song requests for the station.
     */
    public function index(Station $station)
    {
        if ($station->user_id !== auth()->id()) abort(403);

        $requests = SongRequest::where('station_id', $station->id)
            ->with('media')
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return inertia('Station/Requests', [
            'station' => $station,
            'requests' => $requests
        ]);
    }

    /**
     * Approve a request (mark as 'played' or queue it based on your logic).
     */
    public function approve(Station $station, SongRequest $songRequest)
    {
        if ($station->user_id !== auth()->id() || $songRequest->station_id !== $station->id) abort(403);

        $songRequest->update([
            'status' => 'played',
            'played_at' => now(),
        ]);

        return back()->with('success', 'Request approved and scheduled.');
    }

    /**
     * Reject a request.
     */
    public function reject(Station $station, SongRequest $songRequest)
    {
        if ($station->user_id !== auth()->id() || $songRequest->station_id !== $station->id) abort(403);

        $songRequest->update([
            'status' => 'rejected'
        ]);

        return back()->with('success', 'Request rejected.');
    }
}
