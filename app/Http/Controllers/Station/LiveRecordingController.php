<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\LiveRecording;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class LiveRecordingController extends Controller
{
    public function index(Station $station): JsonResponse
    {
        $recordings = LiveRecording::with('djAccount:id,display_name')
            ->where('station_id', $station->id)
            ->orderByDesc('started_at')
            ->paginate(20);

        return response()->json($recordings);
    }

    public function download(Station $station, LiveRecording $liveRecording)
    {
        if ($liveRecording->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if (!Storage::exists($liveRecording->path)) {
            return response()->json(['error' => 'Recording file not found.'], 404);
        }

        return Storage::download($liveRecording->path, $liveRecording->filename);
    }

    public function destroy(Station $station, LiveRecording $liveRecording): JsonResponse
    {
        if ($liveRecording->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Delete file from storage
        if (Storage::exists($liveRecording->path)) {
            Storage::delete($liveRecording->path);
        }

        $liveRecording->delete();

        return response()->json(['message' => 'Recording deleted.']);
    }

    public function updateSettings(Request $request, Station $station): JsonResponse
    {
        $validated = $request->validate([
            'auto_record_live' => 'required|boolean',
            'recording_format' => 'required|in:mp3,ogg,flac',
        ]);

        $station->update($validated);

        return response()->json(['message' => 'Recording settings updated.', 'data' => $station->only('auto_record_live', 'recording_format')]);
    }
}
