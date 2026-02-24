<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Station;

class StationController extends Controller
{
    /**
     * Get formatted timezones with GMT offsets.
     */
    private function getTimezones()
    {
        $timezones = [];
        $now = new \DateTime('now', new \DateTimeZone('UTC'));
        
        foreach (\DateTimeZone::listIdentifiers() as $timezone) {
            $now->setTimezone(new \DateTimeZone($timezone));
            $offset = $now->getOffset();
            $hours = intval($offset / 3600);
            $minutes = abs(intval($offset % 3600 / 60));
            
            $formattedOffset = sprintf('GMT%+03d:%02d', $hours, $minutes);
            $timezones[] = [
                'id' => $timezone,
                'label' => "($formattedOffset) " . str_replace('_', ' ', $timezone),
                'offset' => $offset
            ];
        }

        // Sort by offset, then by name
        usort($timezones, function ($a, $b) {
            if ($a['offset'] === $b['offset']) {
                return strcmp($a['id'], $b['id']);
            }
            return $a['offset'] <=> $b['offset'];
        });

        return $timezones;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $stations = Station::where('user_id', auth()->id())->get();
        return inertia('Station/Index', [
            'stations' => $stations,
            'timezones' => $this->getTimezones()
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, \App\Services\QuotaEnforcementService $quotaService)
    {
        if (!$quotaService->canCreateStation($request->user())) {
            return back()->with('error', 'You have reached your station quota limit.');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'timezone' => 'required|string|timezone',
        ]);

        $station = Station::create([
            ...$validated,
            'user_id' => auth()->id(),
        ]);

        // Assign a random available mount point
        $mountPoint = \App\Models\MountPoint::where('status', 'available')->inRandomOrder()->first();
        if ($mountPoint) {
            $mountPoint->update([
                'status' => 'assigned',
                'station_id' => $station->id,
            ]);
        }

        return redirect()->route('station.manage')->with('success', 'Station created.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Station $station)
    {
        if ($station->user_id !== auth()->id()) abort(403);
        
        $listenerCount = \App\Models\ListenerSession::where('station_id', $station->id)
            ->whereNull('ended_at')
            ->where('updated_at', '>=', now()->subSeconds(30))
            ->count();

        // Ensure mount_point is eager loaded
        $station->load('mountPoint');
        
        return inertia('Station/Show', [
            'station' => $station,
            'timezones' => $this->getTimezones(),
            'initial_listeners' => $listenerCount
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Station $station)
    {
        if ($station->user_id !== auth()->id()) abort(403);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'timezone' => 'required|string',
        ]);

        // Capture config snapshot before applying changes (Phase 6.8)
        \App\Models\StationConfigSnapshot::capture($station, 'Settings updated');

        $station->update($validated);

        return back()->with('success', 'Station updated.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Station $station)
    {
        if ($station->user_id !== auth()->id()) abort(403);
        
        $station->delete();
        return redirect()->route('station.manage')->with('success', 'Station deleted.');
    }
}
