<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Program;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgramController extends Controller
{
    public function index(Station $station): JsonResponse
    {
        $programs = $station->programs()->orderBy('start_time')->get();
        return response()->json(['data' => $programs]);
    }

    public function store(Request $request, Station $station): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'days_of_week' => 'nullable|array',
            'days_of_week.*' => 'integer|min:0|max:6',
        ]);

        $program = $station->programs()->create($validated);

        return response()->json(['data' => $program, 'message' => 'Program created successfully.'], 201);
    }

    public function update(Request $request, Station $station, Program $program): JsonResponse
    {
        if ($program->station_id !== $station->id) {
            abort(404);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'days_of_week' => 'nullable|array',
            'days_of_week.*' => 'integer|min:0|max:6',
        ]);

        $program->update($validated);

        return response()->json(['data' => $program, 'message' => 'Program updated successfully.']);
    }

    public function destroy(Station $station, Program $program): JsonResponse
    {
        if ($program->station_id !== $station->id) {
            abort(404);
        }

        $program->delete();

        return response()->json(['message' => 'Program deleted successfully.']);
    }
}
