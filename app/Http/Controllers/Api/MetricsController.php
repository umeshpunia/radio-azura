<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Station;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class MetricsController extends Controller
{
    /**
     * Return Prometheus-format metrics.
     * GET /api/metrics?token=xxx
     */
    public function index(Request $request): Response
    {
        // Token-based auth for metrics scraping
        $token = $request->query('token');
        $expectedToken = config('app.metrics_token', env('METRICS_TOKEN'));
        if ($expectedToken && $token !== $expectedToken) {
            abort(403, 'Invalid metrics token.');
        }

        $lines = [];
        $lines[] = '# HELP radio_azura_info Application information';
        $lines[] = '# TYPE radio_azura_info gauge';
        $lines[] = 'radio_azura_info{version="1.0"} 1';
        $lines[] = '';

        $stations = Station::all();

        // Station status
        $lines[] = '# HELP radio_azura_station_active Whether the station is active';
        $lines[] = '# TYPE radio_azura_station_active gauge';
        foreach ($stations as $station) {
            $name = $this->sanitizeLabel($station->name);
            $active = $station->is_active ? '1' : '0';
            $lines[] = "radio_azura_station_active{station=\"{$name}\",station_id=\"{$station->id}\"} {$active}";
        }
        $lines[] = '';

        // Current listeners per station
        $lines[] = '# HELP radio_azura_listeners_current Current number of active listeners';
        $lines[] = '# TYPE radio_azura_listeners_current gauge';
        foreach ($stations as $station) {
            $name = $this->sanitizeLabel($station->name);
            try {
                $count = DB::table('listener_sessions')
                    ->where('station_id', $station->id)
                    ->whereNull('ended_at')
                    ->count();
            } catch (\Exception $e) {
                $count = 0;
            }
            $lines[] = "radio_azura_listeners_current{station=\"{$name}\",station_id=\"{$station->id}\"} {$count}";
        }
        $lines[] = '';

        // Total media per station owner
        $lines[] = '# HELP radio_azura_media_total Total number of media files';
        $lines[] = '# TYPE radio_azura_media_total gauge';
        foreach ($stations as $station) {
            $name = $this->sanitizeLabel($station->name);
            try {
                $count = DB::table('media')->where('user_id', $station->user_id)->count();
            } catch (\Exception $e) {
                $count = 0;
            }
            $lines[] = "radio_azura_media_total{station=\"{$name}\",station_id=\"{$station->id}\"} {$count}";
        }
        $lines[] = '';

        // Total song requests
        $lines[] = '# HELP radio_azura_requests_total Total song requests';
        $lines[] = '# TYPE radio_azura_requests_total counter';
        try {
            $totalRequests = DB::table('song_requests')->count();
        } catch (\Exception $e) {
            $totalRequests = 0;
        }
        $lines[] = "radio_azura_requests_total {$totalRequests}";
        $lines[] = '';

        // Queue depth per station
        $lines[] = '# HELP radio_azura_queue_depth Number of upcoming tracks in queue';
        $lines[] = '# TYPE radio_azura_queue_depth gauge';
        foreach ($stations as $station) {
            $name = $this->sanitizeLabel($station->name);
            try {
                $depth = DB::table('station_queues')
                    ->where('station_id', $station->id)
                    ->where('is_played', false)
                    ->count();
            } catch (\Exception $e) {
                $depth = 0;
            }
            $lines[] = "radio_azura_queue_depth{station=\"{$name}\",station_id=\"{$station->id}\"} {$depth}";
        }

        $output = implode("\n", $lines) . "\n";

        return response($output, 200)
            ->header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
    }

    private function sanitizeLabel(string $value): string
    {
        return str_replace(['"', '\\', "\n"], ['\"', '\\\\', ''], $value);
    }
}
