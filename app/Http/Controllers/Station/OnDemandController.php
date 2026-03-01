<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class OnDemandController extends Controller
{
    public function index(Station $station): JsonResponse
    {
        if (!$station->enable_on_demand) {
            return response()->json(['message' => 'On-demand is not enabled for this station.'], 403);
        }

        $query = Media::where('user_id', $station->user_id);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('artist', 'like', "%{$search}%")
                  ->orWhere('album', 'like', "%{$search}%");
            });
        }

        $media = $query->select(['id', 'title', 'artist', 'album', 'duration', 'file_path'])
            ->orderBy('title')
            ->paginate(25);

        return response()->json($media);
    }

    public function download(Station $station, Media $media): BinaryFileResponse
    {
        if (!$station->enable_on_demand) {
            abort(403, 'On-demand is not enabled for this station.');
        }

        $path = storage_path('app/' . $media->file_path);
        if (!file_exists($path)) {
            abort(404, 'File not found.');
        }

        return response()->download($path, $media->title . '.' . pathinfo($media->file_path, PATHINFO_EXTENSION));
    }
}
