<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CloneController extends Controller
{
    public function clone(Request $request, Station $station): JsonResponse
    {
        $request->validate(['name' => 'required|string|max:255|unique:stations,name']);

        $clone = $station->replicate(['id']);
        $clone->name = $request->name;
        $clone->is_active = false;
        $clone->save();

        // Clone playlists
        foreach ($station->playlists as $playlist) {
            $newPlaylist = $playlist->replicate(['id']);
            $newPlaylist->station_id = $clone->id;
            $newPlaylist->save();
        }

        // Clone schedules
        foreach ($station->schedules as $schedule) {
            $newSchedule = $schedule->replicate(['id']);
            $newSchedule->station_id = $clone->id;
            $newSchedule->save();
        }

        // Clone mount points
        foreach ($station->mountPoints as $mount) {
            $newMount = $mount->replicate(['id']);
            $newMount->station_id = $clone->id;
            $newMount->save();
        }

        return response()->json([
            'data' => $clone->fresh(),
            'message' => "Station cloned as '{$clone->name}'.",
        ], 201);
    }
}
