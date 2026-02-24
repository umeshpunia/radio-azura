<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\Playlist;
use App\Services\MediaService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    protected $mediaService;

    public function __construct(MediaService $mediaService)
    {
        $this->mediaService = $mediaService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $adminId = $user->admin_id ?? $user->id;

        $media = Media::where('user_id', $adminId)
            ->latest()
            ->paginate(50);

        // Fetch playlists for the "Add to Playlist" dropdown
        $stationIds = \App\Models\Station::where('user_id', $adminId)->pluck('id');
        $playlists = Playlist::whereIn('station_id', $stationIds)->get(['id', 'name', 'station_id']);

        return Inertia::render('Admin/Media', [
            'media' => $media,
            'playlists' => $playlists,
        ]);
    }

    /**
     * Store a single file upload (used by the queue uploader).
     * Returns JSON so the frontend can track progress per-file.
     */
    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:mp3,wav,ogg,aac,flac,m4a|max:102400', // 100MB limit
        ]);

        $user = $request->user();
        $admin = $user->admin_id ? \App\Models\User::find($user->admin_id) : $user;

        $media = $this->mediaService->processUpload($admin, $request->file('file'));

        return response()->json([
            'success' => true,
            'media' => $media,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Media $media)
    {
        $user = $request->user();
        $adminId = $user->admin_id ?? $user->id;

        if ($media->user_id !== $adminId) {
            abort(403);
        }

        $admin = \App\Models\User::find($media->user_id);
        $adminQuota = $admin->adminQuota;
        $driver = $adminQuota->storage_driver ?? 'local';
        $rootPath = $adminQuota->storage_root_path;
        $fullPath = "{$rootPath}/media/{$media->path}";

        // Delete audio file from storage
        if (Storage::disk($driver)->exists($fullPath)) {
            Storage::disk($driver)->delete($fullPath);
        }

        // Delete cover art if exists
        if ($media->art_path && Storage::disk('public')->exists($media->art_path)) {
            Storage::disk('public')->delete($media->art_path);
        }

        // Detach from all playlists
        $media->playlists()->detach();

        // Delete from database
        $media->delete();

        return response()->json(['success' => true]);
    }

    /**
     * Attach a media file to a playlist.
     */
    public function addToPlaylist(Request $request, Media $media)
    {
        $request->validate([
            'playlist_id' => 'required|exists:playlists,id',
        ]);

        $user = $request->user();
        $adminId = $user->admin_id ?? $user->id;

        if ($media->user_id !== $adminId) {
            abort(403);
        }

        $playlist = Playlist::findOrFail($request->playlist_id);

        // Check if already attached
        if (!$playlist->media()->where('media.id', $media->id)->exists()) {
            $maxOrder = $playlist->media()->max('playlist_media.sort_order') ?? 0;
            $playlist->media()->attach($media->id, [
                'sort_order' => $maxOrder + 1,
                'weight' => 1,
            ]);
        }

        return response()->json(['success' => true, 'message' => "Added to {$playlist->name}"]);
    }

    /**
     * Stream an audio file for playback.
     */
    public function stream(Request $request, Media $media)
    {
        $user = $request->user();
        $adminId = $user->admin_id ?? $user->id;

        if ($media->user_id !== $adminId) {
            abort(403);
        }

        $admin = \App\Models\User::find($media->user_id);
        $adminQuota = $admin->adminQuota;
        $driver = $adminQuota->storage_driver ?? 'local';
        $rootPath = $adminQuota->storage_root_path;
        $fullPath = "{$rootPath}/media/{$media->path}";

        if (!Storage::disk($driver)->exists($fullPath)) {
            abort(404, 'File not found.');
        }

        $mimeType = match(strtolower(pathinfo($media->path, PATHINFO_EXTENSION))) {
            'mp3' => 'audio/mpeg',
            'wav' => 'audio/wav',
            'ogg' => 'audio/ogg',
            'aac' => 'audio/aac',
            'flac' => 'audio/flac',
            default => 'application/octet-stream',
        };

        return response()->stream(function () use ($driver, $fullPath) {
            $stream = Storage::disk($driver)->readStream($fullPath);
            fpassthru($stream);
            if (is_resource($stream)) {
                fclose($stream);
            }
        }, 200, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline',
            'Accept-Ranges' => 'bytes',
        ]);
    }
}
