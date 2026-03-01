<?php

namespace App\Http\Controllers;

use App\Models\DjScheduleSlot;
use App\Models\PlaylistSchedule;
use App\Models\Schedule;
use App\Models\Station;
use Illuminate\Http\JsonResponse;

class PublicScheduleController extends Controller
{
    public function show(Station $station): JsonResponse
    {
        // Gather playlist schedules
        $playlistSchedules = Schedule::where('station_id', $station->id)
            ->with('playlist:id,name')
            ->get()
            ->map(fn($s) => [
                'id' => $s->id,
                'type' => 'playlist',
                'title' => $s->playlist?->name ?? 'Unknown Playlist',
                'day_of_week' => $s->day_of_week,
                'start_time' => $s->start_time,
                'end_time' => $s->end_time,
                'color' => '#6366f1',
            ]);

        // Gather DJ schedule slots
        $djSlots = DjScheduleSlot::where('station_id', $station->id)
            ->with('djAccount:id,display_name')
            ->get()
            ->map(fn($s) => [
                'id' => $s->id,
                'type' => 'dj',
                'title' => $s->title ?: ($s->djAccount?->display_name ?? 'DJ Show'),
                'day_of_week' => $s->day_of_week,
                'start_time' => $s->start_time,
                'end_time' => $s->end_time,
                'color' => '#f59e0b',
            ]);

        return response()->json([
            'station' => [
                'id' => $station->id,
                'name' => $station->name,
            ],
            'schedule' => $playlistSchedules->concat($djSlots)->sortBy('day_of_week')->values(),
        ]);
    }
}
