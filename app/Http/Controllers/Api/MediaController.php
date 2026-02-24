<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Station;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(Station $station)
    {
        $user = auth()->user();
        $adminId = $user->admin_id ?? $user->id;

        // Media is now scoped by admin user, not station
        $media = Media::where('user_id', $adminId)
            ->orderBy('created_at', 'desc')
            ->paginate(50);

        return response()->json($media);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, Station $station, \App\Services\MediaService $mediaService)
    {
        $user = auth()->user();
        $admin = $user->admin_id ? \App\Models\User::find($user->admin_id) : $user;

        $request->validate([
            'files.*' => 'required|file|mimes:mp3,ogg,aac,flac|max:50000',
            'directory' => 'nullable|string'
        ]);

        $uploadedMedia = [];
        $files = $request->file('files');
        if (!is_array($files)) {
            $files = [$files];
        }

        foreach ($files as $file) {
            $media = $mediaService->processUpload($admin, $file, $request->input('directory', ''));
            $uploadedMedia[] = $media;
        }

        return response()->json(['message' => 'Upload successful', 'media' => $uploadedMedia], 201);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Station $station, Media $media)
    {
        $user = auth()->user();
        $adminId = $user->admin_id ?? $user->id;

        if ($media->user_id !== $adminId) abort(403);

        $admin = \App\Models\User::find($media->user_id);
        $adminQuota = $admin->adminQuota;
        $storageDriver = $adminQuota->storage_driver ?? 'local';
        $rootPath = $adminQuota->storage_root_path;

        $fullStorePath = "{$rootPath}/media/{$media->path}";
        Storage::disk($storageDriver)->delete($fullStorePath);

        $media->delete();

        return response()->json(['message' => 'Media deleted successfully']);
    }
}
