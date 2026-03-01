<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\AdBreak;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdBreakController extends Controller
{
    public function index(Station $station): JsonResponse
    {
        return response()->json(['data' => $station->adBreaks()->orderBy('priority')->get()]);
    }

    public function store(Request $request, Station $station): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:pre_roll,mid_roll',
            'audio' => 'required|file|mimes:mp3,ogg,wav,m4a|max:20480',
            'priority' => 'nullable|integer|min:1|max:10',
            'schedule' => 'nullable|json',
        ]);

        $path = $request->file('audio')->store("ads/{$station->id}", 'public');

        // Extract duration
        $duration = 0;
        try {
            $output = shell_exec("ffprobe -v error -show_entries format=duration -of csv=p=0 " . escapeshellarg(Storage::disk('public')->path($path)));
            $duration = (int) round(floatval(trim($output)));
        } catch (\Throwable $e) {}

        $ad = AdBreak::create([
            'station_id' => $station->id,
            'name' => $validated['name'],
            'type' => $validated['type'],
            'audio_path' => $path,
            'duration_seconds' => $duration,
            'priority' => $validated['priority'] ?? 5,
            'schedule' => $validated['schedule'] ? json_decode($validated['schedule'], true) : null,
        ]);

        return response()->json(['data' => $ad, 'message' => 'Ad break created.'], 201);
    }

    public function update(Request $request, Station $station, AdBreak $adBreak): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:pre_roll,mid_roll',
            'priority' => 'sometimes|integer|min:1|max:10',
            'is_active' => 'sometimes|boolean',
            'schedule' => 'nullable|json',
        ]);

        if (isset($validated['schedule'])) {
            $validated['schedule'] = json_decode($validated['schedule'], true);
        }

        $adBreak->update($validated);
        return response()->json(['data' => $adBreak->fresh(), 'message' => 'Ad break updated.']);
    }

    public function destroy(Station $station, AdBreak $adBreak): JsonResponse
    {
        if ($adBreak->audio_path) Storage::disk('public')->delete($adBreak->audio_path);
        $adBreak->delete();
        return response()->json(['message' => 'Ad break deleted.']);
    }
}
