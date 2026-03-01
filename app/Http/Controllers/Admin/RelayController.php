<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\RemoteRelay;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RelayController extends Controller
{
    public function index(): JsonResponse
    {
        $relays = RemoteRelay::with('station:id,name')->orderBy('name')->get();
        return response()->json(['data' => $relays]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'station_id' => 'required|uuid|exists:stations,id',
            'name' => 'required|string|max:255',
            'url' => 'required|string|max:500',
            'port' => 'required|integer|min:1|max:65535',
            'mount' => 'required|string|max:255',
            'password' => 'nullable|string|max:255',
            'type' => 'required|in:icecast,shoutcast',
        ]);

        $relay = RemoteRelay::create($validated);
        $relay->load('station:id,name');
        return response()->json(['data' => $relay, 'message' => 'Relay created.'], 201);
    }

    public function update(Request $request, RemoteRelay $remoteRelay): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'url' => 'sometimes|string|max:500',
            'port' => 'sometimes|integer|min:1|max:65535',
            'mount' => 'sometimes|string|max:255',
            'password' => 'nullable|string|max:255',
            'is_active' => 'boolean',
            'type' => 'sometimes|in:icecast,shoutcast',
        ]);

        $remoteRelay->update($validated);
        return response()->json(['data' => $remoteRelay->fresh()->load('station:id,name'), 'message' => 'Relay updated.']);
    }

    public function destroy(RemoteRelay $remoteRelay): JsonResponse
    {
        $remoteRelay->delete();
        return response()->json(['message' => 'Relay deleted.']);
    }
}
