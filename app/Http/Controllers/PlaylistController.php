<?php

namespace App\Http\Controllers;

use App\Models\Playlist;
use App\Models\Station;
use App\Models\Schedule;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class PlaylistController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $adminId = $user->admin_id ?? $user->id;
        
        $stations = Station::where('user_id', $adminId)->get();
        $stationIds = $stations->pluck('id');
        
        $playlists = Playlist::whereIn('station_id', $stationIds)
            ->with(['station', 'schedules'])
            ->latest()
            ->paginate(30);

        return Inertia::render('Admin/Playlists', [
            'playlists' => $playlists,
            'stations' => $stations,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'station_id' => 'required|exists:stations,id',
            'name' => 'required|string|max:255',
            'type' => 'required|string|in:default,scheduled,jingle,custom',
            'weight' => 'required|integer|min:1|max:5',
            'is_enabled' => 'required|boolean',
            // Optional Schedule fields
            'has_schedule' => 'boolean',
            'start_time' => 'nullable|required_if:has_schedule,true|date_format:H:i',
            'end_time' => 'nullable|required_if:has_schedule,true|date_format:H:i',
            'days_of_week' => 'nullable|array',
            'days_of_week.*' => 'integer|min:0|max:6',
        ]);

        $station = Station::findOrFail($validated['station_id']);
        if ($request->user()->id !== $station->user_id && $request->user()->admin_id !== $station->user_id) {
            abort(403);
        }

        return DB::transaction(function () use ($validated, $station) {
            $playlist = Playlist::create([
                'station_id' => $station->id,
                'name' => $validated['name'],
                'type' => $validated['type'],
                'weight' => $validated['weight'],
                'is_enabled' => $validated['is_enabled'],
            ]);

            if ($validated['has_schedule'] ?? false) {
                $schedule = Schedule::create([
                    'station_id' => $station->id,
                    'name' => "Schedule for {$playlist->name}",
                    'start_time' => $validated['start_time'],
                    'end_time' => $validated['end_time'],
                    'days_of_week' => $validated['days_of_week'],
                    'type' => 'recurring',
                ]);

                $playlist->schedules()->attach($schedule->id);
            }

            return redirect()->back()->with('success', "Playlist '{$playlist->name}' created successfully.");
        });
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Playlist $playlist)
    {
        $station = $playlist->station;
        if ($request->user()->id !== $station->user_id && $request->user()->admin_id !== $station->user_id) {
            abort(403);
        }

        $playlist->delete();

    }
}
