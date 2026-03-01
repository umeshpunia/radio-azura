<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MountPoint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MountPointController extends Controller
{
    public function index()
    {
        $mountPoints = MountPoint::with('station:id,name')
            ->orderBy('path')
            ->get();

        return Inertia::render('Admin/MountPoints', [
            'mountPoints' => $mountPoints,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'path' => 'required|string|max:255|unique:mount_points,path',
            'port' => 'required|integer|min:1024|max:65535',
            'max_listeners' => 'nullable|integer|min:0',
            'status' => 'required|in:available,assigned,disabled',
        ]);

        $mount = MountPoint::create($validated);

        return response()->json(['data' => $mount, 'message' => 'Mount point created.'], 201);
    }

    public function update(Request $request, MountPoint $mountPoint): JsonResponse
    {
        $validated = $request->validate([
            'path' => 'sometimes|string|max:255|unique:mount_points,path,' . $mountPoint->id,
            'port' => 'sometimes|integer|min:1024|max:65535',
            'max_listeners' => 'nullable|integer|min:0',
            'status' => 'sometimes|in:available,assigned,disabled',
        ]);

        $mountPoint->update($validated);

        return response()->json(['data' => $mountPoint, 'message' => 'Mount point updated.']);
    }

    public function destroy(MountPoint $mountPoint): JsonResponse
    {
        if ($mountPoint->station_id) {
            return response()->json(['error' => 'Cannot delete an assigned mount point.'], 422);
        }

        $mountPoint->delete();

        return response()->json(['message' => 'Mount point deleted.']);
    }
}
