<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Podcast;
use App\Models\PodcastEpisode;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PodcastController extends Controller
{
    public function index(Station $station): JsonResponse
    {
        $podcasts = Podcast::withCount('episodes')
            ->where('station_id', $station->id)
            ->orderByDesc('updated_at')
            ->get();

        return response()->json(['data' => $podcasts]);
    }

    public function store(Request $request, Station $station): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'author' => 'nullable|string|max:255',
            'language' => 'nullable|string|max:10',
            'category' => 'nullable|string|max:255',
            'explicit' => 'boolean',
            'website_url' => 'nullable|url|max:500',
            'cover_art' => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('cover_art')) {
            $validated['cover_art_path'] = $request->file('cover_art')->store("podcasts/{$station->id}/covers", 'public');
        }
        unset($validated['cover_art']);

        $validated['station_id'] = $station->id;
        $podcast = Podcast::create($validated);

        return response()->json(['data' => $podcast, 'message' => 'Podcast created.'], 201);
    }

    public function update(Request $request, Station $station, Podcast $podcast): JsonResponse
    {
        if ($podcast->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'author' => 'nullable|string|max:255',
            'language' => 'nullable|string|max:10',
            'category' => 'nullable|string|max:255',
            'explicit' => 'boolean',
            'website_url' => 'nullable|url|max:500',
            'is_published' => 'boolean',
            'cover_art' => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('cover_art')) {
            if ($podcast->cover_art_path) Storage::disk('public')->delete($podcast->cover_art_path);
            $validated['cover_art_path'] = $request->file('cover_art')->store("podcasts/{$station->id}/covers", 'public');
        }
        unset($validated['cover_art']);

        $podcast->update($validated);
        return response()->json(['data' => $podcast->fresh(), 'message' => 'Podcast updated.']);
    }

    public function destroy(Station $station, Podcast $podcast): JsonResponse
    {
        if ($podcast->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Delete cover art
        if ($podcast->cover_art_path) Storage::disk('public')->delete($podcast->cover_art_path);
        // Delete all episode files
        foreach ($podcast->episodes as $ep) {
            if ($ep->audio_path) Storage::disk('public')->delete($ep->audio_path);
            if ($ep->cover_art_path) Storage::disk('public')->delete($ep->cover_art_path);
        }

        $podcast->delete();
        return response()->json(['message' => 'Podcast deleted.']);
    }

    // --- Episodes ---

    public function episodes(Station $station, Podcast $podcast): JsonResponse
    {
        $episodes = $podcast->episodes()
            ->orderByDesc('published_at')
            ->get();

        return response()->json(['data' => $episodes]);
    }

    public function storeEpisode(Request $request, Station $station, Podcast $podcast): JsonResponse
    {
        if ($podcast->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'audio' => 'required|file|mimetypes:audio/mpeg,audio/mp3,audio/ogg,audio/wav,audio/x-m4a|max:512000',
            'season' => 'nullable|integer|min:1',
            'episode_number' => 'nullable|integer|min:1',
            'is_published' => 'boolean',
            'published_at' => 'nullable|date',
        ]);

        $audioFile = $request->file('audio');
        $path = $audioFile->store("podcasts/{$station->id}/episodes", 'public');

        // Extract duration via FFprobe if available
        $duration = 0;
        try {
            $output = shell_exec("ffprobe -v error -show_entries format=duration -of csv=p=0 " . escapeshellarg(Storage::disk('public')->path($path)));
            $duration = (int) round(floatval(trim($output)));
        } catch (\Throwable $e) {}

        $episode = PodcastEpisode::create([
            'podcast_id' => $podcast->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'audio_path' => $path,
            'duration_seconds' => $duration,
            'file_size' => $audioFile->getSize(),
            'season' => $validated['season'] ?? null,
            'episode_number' => $validated['episode_number'] ?? null,
            'is_published' => $validated['is_published'] ?? false,
            'published_at' => $validated['published_at'] ?? ($validated['is_published'] ?? false ? now() : null),
        ]);

        return response()->json(['data' => $episode, 'message' => 'Episode created.'], 201);
    }

    public function updateEpisode(Request $request, Station $station, Podcast $podcast, PodcastEpisode $episode): JsonResponse
    {
        if ($podcast->station_id !== $station->id || $episode->podcast_id !== $podcast->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'season' => 'nullable|integer|min:1',
            'episode_number' => 'nullable|integer|min:1',
            'is_published' => 'boolean',
            'published_at' => 'nullable|date',
        ]);

        if (isset($validated['is_published']) && $validated['is_published'] && !$episode->published_at) {
            $validated['published_at'] = now();
        }

        $episode->update($validated);
        return response()->json(['data' => $episode->fresh(), 'message' => 'Episode updated.']);
    }

    public function destroyEpisode(Station $station, Podcast $podcast, PodcastEpisode $episode): JsonResponse
    {
        if ($podcast->station_id !== $station->id || $episode->podcast_id !== $podcast->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        if ($episode->audio_path) Storage::disk('public')->delete($episode->audio_path);
        if ($episode->cover_art_path) Storage::disk('public')->delete($episode->cover_art_path);

        $episode->delete();
        return response()->json(['message' => 'Episode deleted.']);
    }
}
