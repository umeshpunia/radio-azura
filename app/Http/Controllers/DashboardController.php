<?php

namespace App\Http\Controllers;

use App\Models\ListenerSession;
use App\Models\Media;
use App\Models\SongHistory;
use App\Models\Station;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $user = auth()->user();
        $isSuperAdmin = $user->hasRole('Super Admin');

        // Station counts
        $stationsQuery = $isSuperAdmin ? Station::query() : Station::where('user_id', $user->id);
        $totalStations = $stationsQuery->count();
        $activeStations = (clone $stationsQuery)->where('is_active', true)->count();

        // Live listeners (sessions updated in last 30 seconds without an end)
        $liveListeners = ListenerSession::whereNull('ended_at')
            ->where('updated_at', '>=', now()->subSeconds(30))
            ->when(!$isSuperAdmin, function ($q) use ($user) {
                $q->whereHas('station', fn($s) => $s->where('user_id', $user->id));
            })
            ->count();

        // Media stats
        $mediaQuery = $isSuperAdmin
            ? Media::query()
            : Media::where('user_id', $user->id);
        $totalMedia = $mediaQuery->count();

        // Recent song history
        $recentHistory = SongHistory::with(['station:id,name', 'media:id,title,artist'])
            ->when(!$isSuperAdmin, function ($q) use ($user) {
                $q->whereHas('station', fn($s) => $s->where('user_id', $user->id));
            })
            ->orderByDesc('played_at')
            ->take(10)
            ->get()
            ->map(fn($h) => [
                'id' => $h->id,
                'station' => $h->station?->name ?? 'Unknown',
                'song' => ($h->media?->title ?? $h->title ?? 'Unknown') . ' - ' . ($h->media?->artist ?? $h->artist ?? 'Unknown'),
                'time' => $h->played_at?->diffForHumans() ?? '',
                'listeners' => $h->listeners ?? 0,
            ]);

        // Station statuses
        $stations = $stationsQuery->get(['id', 'name', 'is_active', 'icecast_pid'])->map(fn($s) => [
            'id' => $s->id,
            'name' => $s->name,
            'is_active' => $s->is_active,
            'is_running' => !empty($s->icecast_pid),
        ]);

        return Inertia::render('dashboard', [
            'stats' => [
                'active_stations' => $activeStations,
                'total_stations' => $totalStations,
                'live_listeners' => $liveListeners,
                'total_media' => $totalMedia,
            ],
            'recent_history' => $recentHistory,
            'station_statuses' => $stations,
        ]);
    }
}
