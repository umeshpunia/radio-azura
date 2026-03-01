<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\ListenerSession;
use App\Models\SongHistory;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    /**
     * Station analytics summary.
     */
    public function analytics(Station $station): JsonResponse
    {
        $today = now()->startOfDay();

        // Unique listeners today
        $totalListenersToday = ListenerSession::where('station_id', $station->id)
            ->where('started_at', '>=', $today)
            ->distinct('ip_address')
            ->count('ip_address');

        // Peak concurrent listeners (from song history snapshots)
        $peakListeners = SongHistory::where('station_id', $station->id)
            ->where('played_at', '>=', $today)
            ->max('listeners') ?? 0;

        // Songs played today
        $totalSongsPlayed = SongHistory::where('station_id', $station->id)
            ->where('played_at', '>=', $today)
            ->count();

        // Average listen duration
        $avgDuration = ListenerSession::where('station_id', $station->id)
            ->where('started_at', '>=', $today)
            ->whereNotNull('ended_at')
            ->selectRaw('AVG(TIMESTAMPDIFF(SECOND, started_at, ended_at)) as avg_seconds')
            ->value('avg_seconds');

        $avgMinutes = $avgDuration ? round($avgDuration / 60) : 0;

        // Top songs (last 7 days)
        $topSongs = SongHistory::where('station_id', $station->id)
            ->where('played_at', '>=', now()->subDays(7))
            ->selectRaw('title, artist, COUNT(*) as play_count')
            ->groupBy('title', 'artist')
            ->orderByDesc('play_count')
            ->limit(10)
            ->get();

        // Hourly listener distribution (today)
        $hourlyListeners = [];
        for ($h = 0; $h < 24; $h++) {
            $hourlyListeners[$h] = ListenerSession::where('station_id', $station->id)
                ->where('started_at', '>=', $today->copy()->addHours($h))
                ->where('started_at', '<', $today->copy()->addHours($h + 1))
                ->count();
        }

        return response()->json([
            'total_listeners_today' => $totalListenersToday,
            'peak_listeners' => $peakListeners,
            'total_songs_played' => $totalSongsPlayed,
            'avg_listen_duration' => $avgMinutes . 'm',
            'top_songs' => $topSongs,
            'hourly_listeners' => array_values($hourlyListeners),
        ]);
    }

    /**
     * Export compliance history as a CSV for PRO reporting.
     */
    public function complianceExport(Request $request, Station $station): StreamedResponse
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date'   => 'required|date|after_or_equal:start_date',
        ]);

        $startDate = \Carbon\Carbon::parse($request->start_date)->startOfDay();
        $endDate   = \Carbon\Carbon::parse($request->end_date)->endOfDay();

        $filename = "compliance_report_" . $station->id . "_" . $startDate->format('Y-m-d') . ".csv";

        return response()->streamDownload(function () use ($station, $startDate, $endDate) {
            $handle = fopen('php://output', 'w');
            
            fputcsv($handle, ['Played At', 'Artist', 'Title', 'ISRC', 'Duration (Seconds)']);

            $station->songHistories()
                ->with('media')
                ->whereBetween('played_at', [$startDate, $endDate])
                ->orderBy('played_at', 'asc')
                ->chunk(500, function ($histories) use ($handle) {
                    foreach ($histories as $history) {
                        fputcsv($handle, [
                            $history->played_at->toDateTimeString(),
                            $history->artist,
                            $history->title,
                            $history->media?->isrc ?? '',
                            $history->duration_played ?? ($history->media?->duration ?? 0),
                        ]);
                    }
                });

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }
}

