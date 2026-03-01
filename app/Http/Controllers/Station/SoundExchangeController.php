<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\SongHistory;
use App\Models\Station;
use Illuminate\Http\Response;
use Illuminate\Http\Request;

class SoundExchangeController extends Controller
{
    public function export(Request $request, Station $station): Response
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
        ]);

        $history = SongHistory::where('station_id', $station->id)
            ->whereBetween('played_at', [$request->start_date, $request->end_date])
            ->with('media')
            ->orderBy('played_at')
            ->get();

        // SoundExchange CSV format headers
        $csv = "NAME_OF_SERVICE,FEATURED_ARTIST,SOUND_RECORDING_TITLE,ISRC,ACTUAL_TOTAL_PERFORMANCES,CHANNEL_OR_PROGRAM_NAME,PLAY_FREQUENCY\n";

        $serviceName = $station->name;
        $grouped = $history->groupBy(function ($item) {
            return ($item->artist ?? 'Unknown') . '|||' . ($item->title ?? 'Unknown');
        });

        foreach ($grouped as $key => $plays) {
            [$artist, $title] = explode('|||', $key);
            $isrc = $plays->first()->media?->isrc ?? '';
            $count = $plays->count();

            $csv .= implode(',', [
                '"' . str_replace('"', '""', $serviceName) . '"',
                '"' . str_replace('"', '""', $artist) . '"',
                '"' . str_replace('"', '""', $title) . '"',
                '"' . $isrc . '"',
                $count,
                '"' . str_replace('"', '""', $serviceName) . '"',
                '"' . ($request->start_date . ' to ' . $request->end_date) . '"',
            ]) . "\n";
        }

        $filename = "soundexchange_{$station->id}_{$request->start_date}_{$request->end_date}.csv";

        return response($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }
}
