<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Station;
use App\Services\StationOrchestrator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StationOrchestrationController extends Controller
{
    public function __construct(
        private StationOrchestrator $orchestrator,
    ) {}

    /**
     * Start streaming for a station.
     * POST /api/station/{station}/start
     */
    public function start(Station $station): JsonResponse
    {
        $results = $this->orchestrator->startStation($station);

        $success = $results['icecast'] && $results['liquidsoap'];
        return response()->json([
            'success' => $success,
            'message' => $success ? 'Station started successfully' : 'Station start had issues',
            'details' => $results,
        ], $success ? 200 : 500);
    }

    /**
     * Stop streaming for a station.
     * POST /api/station/{station}/stop
     */
    public function stop(Station $station): JsonResponse
    {
        $results = $this->orchestrator->stopStation($station);

        return response()->json([
            'success' => true,
            'message' => 'Station stopped',
            'details' => $results,
        ]);
    }

    /**
     * Restart streaming for a station.
     * POST /api/station/{station}/restart
     */
    public function restart(Station $station): JsonResponse
    {
        $results = $this->orchestrator->restartStation($station);

        $success = $results['icecast'] && $results['liquidsoap'];
        return response()->json([
            'success' => $success,
            'message' => $success ? 'Station restarted successfully' : 'Restart had issues',
            'details' => $results,
        ]);
    }

    /**
     * Get streaming status for a station.
     * GET /api/station/{station}/streaming-status
     */
    public function streamingStatus(Station $station): JsonResponse
    {
        $status = $this->orchestrator->status($station);

        return response()->json($status);
    }

    /**
     * Hot-reload configs for a station.
     * POST /api/station/{station}/reload-config
     */
    public function reloadConfig(Station $station): JsonResponse
    {
        $results = $this->orchestrator->reloadConfig($station);

        return response()->json([
            'success' => $results['icecast'] && $results['liquidsoap'],
            'message' => 'Config reloaded',
            'details' => $results,
        ]);
    }
}
