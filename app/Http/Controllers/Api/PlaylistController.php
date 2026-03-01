<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Playlist;
use App\Models\Station;
use Illuminate\Http\Request;

class PlaylistController extends Controller
{
    public function index(Station $station)
    {
        return response()->json(
            $station->playlists()->withCount('media')->latest()->get()
        );
    }

    public function show(Station $station, Playlist $playlist)
    {
        if ($playlist->station_id !== $station->id) {
            abort(403);
        }

        $playlist->load(['media' => function ($query) {
            $query->orderByPivot('sort_order', 'asc');
        }]);

        return response()->json($playlist);
    }

    public function store(Request $request, Station $station)
    {
        // Enforce quota here later
        
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|in:default,scheduled,jingle,custom',
            'is_enabled' => 'boolean',
            'is_fallback' => 'boolean',
            'weight' => 'integer|min:1|max:20',
        ]);

        if ($validated['is_fallback'] ?? false) {
            $station->playlists()->update(['is_fallback' => false]);
            $validated['is_fallback'] = true;
        }

        $playlist = $station->playlists()->create($validated);

        return response()->json($playlist, 201);
    }

    public function update(Request $request, Station $station, Playlist $playlist)
    {
        if ($playlist->station_id !== $station->id) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'string|max:255',
            'type' => 'string|in:default,scheduled,jingle,custom',
            'is_enabled' => 'boolean',
            'is_fallback' => 'boolean',
            'weight' => 'integer|min:1|max:20',
        ]);

        if ($validated['is_fallback'] ?? false) {
            $station->playlists()->where('id', '!=', $playlist->id)->update(['is_fallback' => false]);
            $validated['is_fallback'] = true;
        }

        $playlist->update($validated);

        return response()->json($playlist);
    }

    public function destroy(Station $station, Playlist $playlist)
    {
        if ($playlist->station_id !== $station->id) {
            abort(403);
        }

        $playlist->delete();

        return response()->noContent();
    }

    public function attachMedia(Request $request, Station $station, Playlist $playlist)
    {
        if ($playlist->station_id !== $station->id) {
            abort(403);
        }

        $validated = $request->validate([
            'media_id' => 'required|uuid|exists:media,id',
            'weight' => 'integer|min:0|max:100',
        ]);

        // Only attach if it belongs to the station
        $media = $station->media()->findOrFail($validated['media_id']);

        if (!$playlist->media()->where('media_id', $media->id)->exists()) {
            $playlist->media()->attach($media->id, [
                'id' => \Illuminate\Support\Str::uuid()->toString(),
                'weight' => $validated['weight'] ?? 0,
            ]);
        }

        return response()->json(['message' => 'Media attached']);
    }

    public function detachMedia(Request $request, Station $station, Playlist $playlist, string $mediaId)
    {
        if ($playlist->station_id !== $station->id) {
            abort(403);
        }

        $playlist->media()->detach($mediaId);

        return response()->json(['message' => 'Media detached']);
    }

    public function reorderMedia(Request $request, Station $station, Playlist $playlist)
    {
        if ($playlist->station_id !== $station->id) {
            abort(403);
        }

        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|uuid|exists:media,id',
            'items.*.sort_order' => 'required|integer',
        ]);

        foreach ($validated['items'] as $item) {
            $playlist->media()->updateExistingPivot($item['id'], [
                'sort_order' => $item['sort_order'],
            ]);
        }

        return response()->json(['message' => 'Order updated successfully']);
    }
}
