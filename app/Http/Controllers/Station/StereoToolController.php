<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\StereoToolProfile;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class StereoToolController extends Controller
{
    public function index(Station $station): JsonResponse
    {
        return response()->json(['data' => $station->stereoToolProfiles()->orderBy('name')->get()]);
    }

    public function uploadBinary(Request $request, Station $station): JsonResponse
    {
        $request->validate(['binary' => 'required|file|max:51200', 'name' => 'required|string|max:255']);

        $path = $request->file('binary')->store("stereo-tool/{$station->id}/binaries", 'public');

        $profile = StereoToolProfile::create([
            'station_id' => $station->id,
            'name' => $request->name,
            'binary_path' => $path,
        ]);

        return response()->json(['data' => $profile, 'message' => 'Binary uploaded.'], 201);
    }

    public function uploadProfile(Request $request, Station $station, StereoToolProfile $stereoToolProfile): JsonResponse
    {
        $request->validate(['profile' => 'required|file|max:10240']);

        $path = $request->file('profile')->store("stereo-tool/{$station->id}/profiles", 'public');
        $stereoToolProfile->update(['profile_path' => $path]);

        return response()->json(['data' => $stereoToolProfile->fresh(), 'message' => 'Processing profile uploaded.']);
    }

    public function activate(Station $station, StereoToolProfile $stereoToolProfile): JsonResponse
    {
        // Deactivate all other profiles for this station
        StereoToolProfile::where('station_id', $station->id)->update(['is_active' => false]);
        $stereoToolProfile->update(['is_active' => true]);

        return response()->json(['message' => 'Profile activated.']);
    }

    public function deactivate(Station $station, StereoToolProfile $stereoToolProfile): JsonResponse
    {
        $stereoToolProfile->update(['is_active' => false]);
        return response()->json(['message' => 'Profile deactivated.']);
    }

    public function destroy(Station $station, StereoToolProfile $stereoToolProfile): JsonResponse
    {
        if ($stereoToolProfile->binary_path) Storage::disk('public')->delete($stereoToolProfile->binary_path);
        if ($stereoToolProfile->profile_path) Storage::disk('public')->delete($stereoToolProfile->profile_path);
        $stereoToolProfile->delete();
        return response()->json(['message' => 'Profile deleted.']);
    }
}
