<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BulkMediaController extends Controller
{
    public function export(Station $station)
    {
        $media = Media::where('user_id', $station->user_id)
            ->select(['id', 'title', 'artist', 'album', 'genre', 'duration', 'file_path'])
            ->orderBy('title')
            ->get();

        $csv = "id,title,artist,album,genre,duration\n";
        foreach ($media as $m) {
            $csv .= sprintf(
                '"%s","%s","%s","%s","%s",%s' . "\n",
                $m->id,
                str_replace('"', '""', $m->title ?? ''),
                str_replace('"', '""', $m->artist ?? ''),
                str_replace('"', '""', $m->album ?? ''),
                str_replace('"', '""', $m->genre ?? ''),
                $m->duration ?? 0
            );
        }

        return response($csv)
            ->header('Content-Type', 'text/csv')
            ->header('Content-Disposition', 'attachment; filename="' . $station->name . '_media.csv"');
    }

    public function import(Request $request, Station $station): JsonResponse
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt']);

        $file = $request->file('file');
        $rows = array_map('str_getcsv', file($file->getPathname()));
        $headers = array_shift($rows);

        $updated = 0;
        foreach ($rows as $row) {
            $data = array_combine($headers, $row);
            if (empty($data['id'])) continue;

            $media = Media::where('id', $data['id'])->where('user_id', $station->user_id)->first();
            if (!$media) continue;

            $media->update(array_filter([
                'title' => $data['title'] ?? null,
                'artist' => $data['artist'] ?? null,
                'album' => $data['album'] ?? null,
                'genre' => $data['genre'] ?? null,
            ]));
            $updated++;
        }

        return response()->json(['message' => "Updated {$updated} tracks."]);
    }
}
