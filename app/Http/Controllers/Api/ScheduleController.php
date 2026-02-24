<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use App\Models\Station;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ScheduleController extends Controller
{
    public function index(Station $station)
    {
        return response()->json(
            $station->schedules()->with('playlists')->get()
        );
    }

    public function store(Request $request, Station $station)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'is_active' => 'boolean',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'days_of_week' => 'nullable|array',
            'days_of_week.*' => 'integer|min:0|max:6',
            'type' => ['required', Rule::in(['recurring', 'once'])],
            'weight' => 'integer|min:1',
            'playlists' => 'nullable|array',
            'playlists.*.id' => 'required|uuid|exists:playlists,id',
            'playlists.*.weight' => 'integer|min:0',
        ]);

        $schedule = $station->schedules()->create([
            'name' => $validated['name'],
            'is_active' => $validated['is_active'] ?? true,
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'days_of_week' => $validated['days_of_week'] ?? null,
            'type' => $validated['type'],
            'weight' => $validated['weight'] ?? 1,
        ]);

        if (!empty($validated['playlists'])) {
            $pivotData = [];
            foreach ($validated['playlists'] as $playlistData) {
                // Ensure playlist belongs to the station
                $playlist = $station->playlists()->find($playlistData['id']);
                if ($playlist) {
                    $pivotData[$playlist->id] = [
                        'id' => (string) \Illuminate\Support\Str::uuid(),
                        'weight' => $playlistData['weight'] ?? 0,
                    ];
                }
            }
            $schedule->playlists()->sync($pivotData);
        }

        return response()->json($schedule->load('playlists'), 201);
    }

    public function checkConflicts(Request $request, Station $station)
    {
        $validated = $request->validate([
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'days_of_week' => 'nullable|array',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'ignore_schedule_id' => 'nullable|uuid'
        ]);

        $query = $station->schedules()
            ->where('is_active', true);

        if (!empty($validated['ignore_schedule_id'])) {
            $query->where('id', '!=', $validated['ignore_schedule_id']);
        }

        // Time overlap logic
        $query->where(function ($q) use ($validated) {
            $q->whereBetween('start_time', [$validated['start_time'], $validated['end_time']])
              ->orWhereBetween('end_time', [$validated['start_time'], $validated['end_time']])
              ->orWhere(function ($q2) use ($validated) {
                  $q2->where('start_time', '<=', $validated['start_time'])
                     ->where('end_time', '>=', $validated['end_time']);
              });
        });

        // Date overlap
        if (!empty($validated['start_date']) || !empty($validated['end_date'])) {
            $query->where(function ($q) use ($validated) {
                // If the existing schedule has NO dates, it potentially overlaps everything
                $q->whereNull('start_date')
                  ->orWhere(function ($q2) use ($validated) {
                      $start = $validated['start_date'] ?? '2000-01-01';
                      $end = $validated['end_date'] ?? '2099-12-31';
                      $q2->whereBetween('start_date', [$start, $end])
                         ->orWhereBetween('end_date', [$start, $end]);
                  });
            });
        }

        $conflicts = $query->get();

        // Optional deeper check for days_of_week overlap in PHP
        if (!empty($validated['days_of_week'])) {
            $conflicts = $conflicts->filter(function ($schedule) use ($validated) {
                if (empty($schedule->days_of_week)) return true; // Repeats every day
                return count(array_intersect($schedule->days_of_week, $validated['days_of_week'])) > 0;
            });
        }

        return response()->json([
            'has_conflicts' => $conflicts->isNotEmpty(),
            'conflicting_schedules' => $conflicts->values()
        ]);
    }
    public function update(Request $request, Station $station, Schedule $schedule)
    {
        if ($schedule->station_id !== $station->id) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'string|max:255',
            'is_active' => 'boolean',
            'start_time' => 'date_format:H:i',
            'end_time' => 'date_format:H:i',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'days_of_week' => 'nullable|array',
            'days_of_week.*' => 'integer|min:0|max:6',
            'type' => [Rule::in(['recurring', 'once'])],
            'weight' => 'integer|min:1',
            'playlists' => 'nullable|array',
            'playlists.*.id' => 'required|uuid|exists:playlists,id',
            'playlists.*.weight' => 'integer|min:0',
        ]);

        $schedule->update($validated);

        if (isset($validated['playlists'])) {
            $pivotData = [];
            foreach ($validated['playlists'] as $playlistData) {
                $playlist = $station->playlists()->find($playlistData['id']);
                if ($playlist) {
                    $pivotData[$playlist->id] = [
                        'id' => (string) \Illuminate\Support\Str::uuid(),
                        'weight' => $playlistData['weight'] ?? 0,
                    ];
                }
            }
            $schedule->playlists()->sync($pivotData);
        }

        return response()->json($schedule->load('playlists'));
    }

    public function destroy(Station $station, Schedule $schedule)
    {
        if ($schedule->station_id !== $station->id) {
            abort(403);
        }

        $schedule->delete();

        return response()->noContent();
    }
}
