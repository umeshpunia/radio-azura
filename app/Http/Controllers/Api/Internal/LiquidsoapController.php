<?php

namespace App\Http\Controllers\Api\Internal;

use App\Http\Controllers\Controller;
use App\Models\Station;
use App\Services\PlaylistTypeService;
use App\Services\ScheduleResolverService;
use App\Services\RulesEngine\RulesEngineService;
use Illuminate\Http\Request;
use Carbon\Carbon;

class LiquidsoapController extends Controller
{
    private RulesEngineService $rulesEngine;
    private PlaylistTypeService $playlistTypeService;
    private ScheduleResolverService $scheduleResolver;

    public function __construct(
        RulesEngineService $rulesEngine,
        PlaylistTypeService $playlistTypeService,
        ScheduleResolverService $scheduleResolver
    ) {
        $this->rulesEngine = $rulesEngine;
        $this->playlistTypeService = $playlistTypeService;
        $this->scheduleResolver = $scheduleResolver;
    }

    /**
     * Provide the next song path to Liquidsoap.
     */
    public function nextSong(Request $request, string $stationId)
    {
        $station = Station::find($stationId);

        if (!$station || !$station->is_active) {
            return response('Station offline', 404);
        }

        // 1. Check for interrupt/emergency playlists first
        $interruptTrack = $this->checkInterruptPlaylists($station);
        if ($interruptTrack) {
            $this->logHistory($station, $interruptTrack);
            return response($this->resolveMediaPath($station, $interruptTrack), 200)
                ->header('Content-Type', 'text/plain');
        }

        // 2. Use ScheduleResolverService to find the active schedule
        $activeSchedule = $this->scheduleResolver->resolveActiveSchedule($station);

        // 3. Get the playlist from the schedule or fallback
        $playlist = null;
        if ($activeSchedule) {
            $playlists = $activeSchedule->playlists()->with('media')->get();
            if ($playlists->isNotEmpty()) {
                $totalWeight = $playlists->sum('weight') ?: 1;
                $rand = mt_rand(1, $totalWeight);
                $currentWeight = 0;
                foreach ($playlists as $p) {
                    $currentWeight += $p->weight;
                    if ($rand <= $currentWeight) {
                        $playlist = $p;
                        break;
                    }
                }
                $playlist = $playlist ?? $playlists->first();
            }
        }

        if (!$playlist) {
            // Fallback to default active playlists
            $playlists = $station->playlists()
                ->where('is_enabled', true)
                ->whereIn('type', ['default', 'rotation'])
                ->with('media')
                ->get();

            if ($playlists->isEmpty()) {
                // If NO regular playlists exist or are enabled, find the fallback playlist
                $fallbackPlaylist = $station->playlists()
                    ->where('is_fallback', true)
                    ->first();

                if ($fallbackPlaylist) {
                    $playlist = $fallbackPlaylist;
                } else {
                    \Illuminate\Support\Facades\Log::warning("No active or fallback playlist found for station {$station->id}.");
                    return response('No active playlist found', 404);
                }
            } else {
                $totalWeight = $playlists->sum('weight') ?: 1;
                $rand = mt_rand(1, $totalWeight);
                $currentWeight = 0;
                foreach ($playlists as $p) {
                    $currentWeight += $p->weight;
                    if ($rand <= $currentWeight) {
                        $playlist = $p;
                        break;
                    }
                }
                $playlist = $playlist ?? $playlists->first();
            }
        }

        // 4. Get next track using PlaylistTypeService
        $media = $playlist->type === 'sequential'
            ? $this->playlistTypeService->getNextSequentialTrack($playlist, $station)
            : $this->playlistTypeService->getNextTrack($playlist, $station);

        if (!$media) {
            \Illuminate\Support\Facades\Log::error("No valid track found for station {$station->id}.");
            return response('No valid media found', 404);
        }

        // 5. Log history and return path
        $this->logHistory($station, $media);
        return response($this->resolveMediaPath($station, $media), 200)
            ->header('Content-Type', 'text/plain');
    }

    /**
     * Check for interrupt/emergency playlists that should override normal playback.
     */
    private function checkInterruptPlaylists(Station $station): ?\App\Models\Media
    {
        $interruptPlaylists = $station->playlists()
            ->where('is_enabled', true)
            ->whereIn('type', ['interrupt', 'emergency'])
            ->with('media')
            ->get();

        foreach ($interruptPlaylists as $playlist) {
            $track = $this->playlistTypeService->getNextTrack($playlist, $station);
            if ($track) {
                return $track;
            }
        }

        return null;
    }

    /**
     * Resolve the absolute file path for a media item.
     */
    private function resolveMediaPath(Station $station, \App\Models\Media $media): string
    {
        $admin = \App\Models\User::find($station->user_id);
        $adminQuota = $admin->adminQuota;
        $driver = $adminQuota->storage_driver ?? 'local';

        if ($driver === 'local') {
            $rootPath = $adminQuota->storage_root_path;
            return storage_path("app/private/{$rootPath}/media/{$media->path}");
        } else {
            return \Illuminate\Support\Facades\Storage::disk('s3')->temporaryUrl(
                "{$adminQuota->storage_root_path}/media/{$media->path}",
                now()->addMinutes(60)
            );
        }
    }

    /**
     * Log the played track to song history.
     */
    private function logHistory(Station $station, \App\Models\Media $media): void
    {
        $history = \App\Models\SongHistory::create([
            'station_id' => $station->id,
            'media_id' => $media->id,
            'artist' => $media->artist,
            'title' => $media->title,
            'played_at' => Carbon::now(),
        ]);

        \App\Jobs\SyncExternalDirectoryMetadataJob::dispatch($station, $history);
    }
}
