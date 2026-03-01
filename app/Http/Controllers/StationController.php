<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Station;
use Illuminate\Support\Str;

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
        $user = auth()->user();
        // Team members see their admin's stations; admins see their own
        $ownerId = $user->admin_id ?? $user->id;
        $stations = Station::where('user_id', $ownerId)->with('mountPoints')->get();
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

        // Generate unique 5-character alphanumeric mount point path
        do {
            $mountPath = '/' . strtolower(\Illuminate\Support\Str::random(5));
        } while (\App\Models\MountPoint::where('path', $mountPath)->exists());

        // Auto-generate source password for broadcasting software
        $sourcePassword = \Illuminate\Support\Str::random(16);

        // Create the mount point with connection credentials
        $station->mountPoints()->create([
            'path' => $mountPath,
            'status' => 'assigned',
            'format' => 'mp3',
            'bitrate' => 128,
            'is_default' => true,
            'max_listeners' => 100,
            'source_password' => $sourcePassword,
            'is_active' => true,
        ]);

        return redirect()->route('station.manage')->with('success', 'Station created.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Station $station)
    {
        $user = auth()->user();
        $ownerId = $user->admin_id ?? $user->id;
        if ($station->user_id !== $ownerId) abort(403);
        
        $listenerCount = \App\Models\ListenerSession::where('station_id', $station->id)
            ->whereNull('ended_at')
            ->count();

        // Load mount points for connection credentials
        $station->load('mountPoints');
        
        return inertia('Station/Show', [
            'station' => $station,
            'timezones' => $this->getTimezones(),
            'initial_listeners' => $listenerCount,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Station $station)
    {
        $user = auth()->user();
        $ownerId = $user->admin_id ?? $user->id;
        if ($station->user_id !== $ownerId) abort(403);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'timezone' => 'required|string',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp,svg|max:2048',
        ]);

        // Capture config snapshot before applying changes (Phase 6.8)
        \App\Models\StationConfigSnapshot::capture($station, 'Settings updated');

        if ($request->hasFile('logo')) {
            if ($station->logo_path) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($station->logo_path);
            }
            $validated['logo_path'] = $request->file('logo')->store('stations/logos', 'public');
        }

        $station->update($validated);

        return back()->with('success', 'Station updated.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Station $station)
    {
        $user = auth()->user();
        $ownerId = $user->admin_id ?? $user->id;
        if ($station->user_id !== $ownerId) abort(403);
        
        $station->delete();
        return redirect()->route('station.manage')->with('success', 'Station deleted.');
    }
}
