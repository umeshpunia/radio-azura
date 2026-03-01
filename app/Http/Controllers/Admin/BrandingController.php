<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BrandingSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BrandingController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = BrandingSetting::whereNull('station_id')->get()->keyBy('key');
        return response()->json(['data' => $settings]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'custom_css' => 'nullable|string|max:50000',
            'custom_js' => 'nullable|string|max:50000',
            'primary_color' => 'nullable|string|max:7',
            'secondary_color' => 'nullable|string|max:7',
            'white_label' => 'nullable|boolean',
            'site_name' => 'nullable|string|max:255',
        ]);

        foreach ($validated as $key => $value) {
            if ($value !== null) {
                $type = match($key) {
                    'custom_css' => 'css',
                    'custom_js' => 'js',
                    'primary_color', 'secondary_color' => 'color',
                    'white_label' => 'boolean',
                    default => 'text',
                };
                BrandingSetting::setValue($key, is_bool($value) ? ($value ? '1' : '0') : (string) $value, $type);
            }
        }

        return response()->json(['message' => 'Branding updated.']);
    }

    public function uploadLogo(Request $request): JsonResponse
    {
        $request->validate(['logo' => 'required|image|max:2048']);
        $path = $request->file('logo')->store('branding', 'public');
        BrandingSetting::setValue('logo_path', $path, 'image');
        return response()->json(['message' => 'Logo uploaded.', 'path' => asset('storage/' . $path)]);
    }

    public function uploadFavicon(Request $request): JsonResponse
    {
        $request->validate(['favicon' => 'required|file|mimes:ico,png,svg|max:512']);
        $path = $request->file('favicon')->store('branding', 'public');
        BrandingSetting::setValue('favicon_path', $path, 'image');
        return response()->json(['message' => 'Favicon uploaded.', 'path' => asset('storage/' . $path)]);
    }
}
