<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use OpenApi\Attributes as OA;
class PublicApiController extends Controller
{
    #[OA\Get(path: '/api/v1/stations', summary: 'List all public stations', tags: ['Stations'])]
    #[OA\Response(
        response: 200,
        description: 'Successful operation',
        content: new OA\JsonContent(type: 'array', items: new OA\Items(type: 'object'))
    )]
    public function index(): JsonResponse
    {
        $stations = Station::where('is_public', true)
            ->where('is_active', true)
            ->select(['id', 'name', 'description', 'logo_path'])
            ->get();

        return response()->json(['data' => $stations]);
    }

    #[OA\Get(path: '/api/v1/stations/{id}', summary: 'Get station details', tags: ['Stations'])]
    #[OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'string'))]
    #[OA\Response(
        response: 200,
        description: 'Successful operation',
        content: new OA\JsonContent(type: 'object')
    )]
    #[OA\Response(response: 404, description: 'Station not found')]
    public function show(Station $station): JsonResponse
    {
        if (!$station->is_public || !$station->is_active) {
            return response()->json(['error' => 'Station not found'], 404);
        }

        $defaultMount = $station->defaultMount();
        
        return response()->json([
            'data' => [
                'id' => $station->id,
                'name' => $station->name,
                'description' => $station->description,
                'logo_path' => $station->logo_path,
                'stream_url' => $defaultMount ? $defaultMount->stream_url : null,
                'social_links' => $station->social_links,
            ]
        ]);
    }

    #[OA\Get(path: '/api/v1/stations/{id}/now-playing', summary: 'Get current now playing data', tags: ['Stations'])]
    #[OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'string'))]
    #[OA\Response(response: 200, description: 'Successful operation')]
    public function nowPlaying(Station $station): JsonResponse
    {
        if (!$station->is_public || !$station->is_active) {
            return response()->json(['error' => 'Station not found'], 404);
        }

        // Defer to the existing logic, just wrapping for v1 mapping if needed.
        // For simplicity, we query the latest song history.
        $nowPlaying = $station->songHistories()
            ->with('media')
            ->orderByDesc('played_at')
            ->first();

        return response()->json([
            'data' => [
                'now_playing' => [
                    'song' => [
                        'id' => $nowPlaying?->media_id,
                        'title' => $nowPlaying?->title,
                        'artist' => $nowPlaying?->artist,
                        'art' => $nowPlaying?->media?->art_path,
                    ],
                    'played_at' => $nowPlaying?->played_at?->timestamp,
                ]
            ]
        ]);
    }
}
