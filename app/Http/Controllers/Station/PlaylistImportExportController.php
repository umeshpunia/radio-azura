<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Playlist;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class PlaylistImportExportController extends Controller
{
    public function export(Station $station, Playlist $playlist): Response
    {
        $tracks = $playlist->media()->orderBy('title')->get();
        $m3u = "#EXTM3U\n";

        foreach ($tracks as $track) {
            $duration = $track->duration_seconds ?? -1;
            $m3u .= "#EXTINF:{$duration},{$track->artist} - {$track->title}\n";
            $m3u .= asset('storage/' . $track->file_path) . "\n";
        }

        $filename = str_replace(' ', '_', $playlist->name) . '.m3u';
        return response($m3u, 200, [
            'Content-Type' => 'audio/x-mpegurl',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    public function import(Request $request, Station $station, Playlist $playlist): JsonResponse
    {
        $request->validate(['file' => 'required|file|max:2048']);

        $content = file_get_contents($request->file('file')->getRealPath());
        $lines = explode("\n", trim($content));

        $imported = 0;
        foreach ($lines as $line) {
            $line = trim($line);
            if (empty($line) || str_starts_with($line, '#')) continue;

            // Try to match by filename in media library
            $filename = basename($line);
            $media = Media::where('user_id', auth()->id())
                ->where('file_path', 'LIKE', "%{$filename}")
                ->first();

            if ($media && !$playlist->media()->where('media_id', $media->id)->exists()) {
                $playlist->media()->attach($media->id);
                $imported++;
            }
        }

        return response()->json(['message' => "{$imported} tracks imported.", 'imported' => $imported]);
    }
}
