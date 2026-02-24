<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Station;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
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
            
            // CSV Headers
            fputcsv($handle, ['Played At', 'Artist', 'Title', 'ISRC', 'Duration (Seconds)']);

            // Chunk records to prevent memory exhaustion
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
