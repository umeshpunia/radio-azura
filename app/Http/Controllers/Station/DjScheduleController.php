<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\DjScheduleSlot;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DjScheduleController extends Controller
{
    public function index(Station $station): JsonResponse
    {
        $slots = DjScheduleSlot::with('djAccount:id,display_name,username')
            ->where('station_id', $station->id)
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();

        return response()->json(['data' => $slots]);
    }

    public function store(Request $request, Station $station): JsonResponse
    {
        $validated = $request->validate([
            'dj_account_id' => 'required|uuid|exists:dj_accounts,id',
            'day_of_week' => 'required|integer|between:0,6',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'title' => 'nullable|string|max:255',
            'auto_enable_source' => 'boolean',
        ]);

        // Check for conflicts
        if (DjScheduleSlot::hasConflict($station->id, $validated['day_of_week'], $validated['start_time'], $validated['end_time'])) {
            return response()->json(['error' => 'This time slot conflicts with an existing schedule.'], 422);
        }

        $validated['station_id'] = $station->id;
        $slot = DjScheduleSlot::create($validated);
        $slot->load('djAccount:id,display_name,username');

        return response()->json(['data' => $slot, 'message' => 'Schedule slot created.'], 201);
    }

    public function update(Request $request, Station $station, DjScheduleSlot $djScheduleSlot): JsonResponse
    {
        if ($djScheduleSlot->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'dj_account_id' => 'sometimes|uuid|exists:dj_accounts,id',
            'day_of_week' => 'sometimes|integer|between:0,6',
            'start_time' => 'sometimes|date_format:H:i',
            'end_time' => 'sometimes|date_format:H:i',
            'title' => 'nullable|string|max:255',
            'is_active' => 'boolean',
            'auto_enable_source' => 'boolean',
        ]);

        $day = $validated['day_of_week'] ?? $djScheduleSlot->day_of_week;
        $start = $validated['start_time'] ?? $djScheduleSlot->start_time;
        $end = $validated['end_time'] ?? $djScheduleSlot->end_time;

        if (DjScheduleSlot::hasConflict($station->id, $day, $start, $end, $djScheduleSlot->id)) {
            return response()->json(['error' => 'This time slot conflicts with an existing schedule.'], 422);
        }

        $djScheduleSlot->update($validated);
        $djScheduleSlot->load('djAccount:id,display_name,username');

        return response()->json(['data' => $djScheduleSlot, 'message' => 'Schedule slot updated.']);
    }

    public function destroy(Station $station, DjScheduleSlot $djScheduleSlot): JsonResponse
    {
        if ($djScheduleSlot->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $djScheduleSlot->delete();
        return response()->json(['message' => 'Schedule slot deleted.']);
    }
}
