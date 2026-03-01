<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StorageLocation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StorageLocationController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => StorageLocation::orderBy('name')->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'adapter' => 'required|in:local,s3',
            's3_bucket' => 'required_if:adapter,s3|nullable|string',
            's3_region' => 'required_if:adapter,s3|nullable|string',
            's3_key' => 'required_if:adapter,s3|nullable|string',
            's3_secret' => 'required_if:adapter,s3|nullable|string',
            's3_endpoint' => 'nullable|string',
            'local_path' => 'required_if:adapter,local|nullable|string',
        ]);

        $location = StorageLocation::create($validated);
        return response()->json(['data' => $location, 'message' => 'Storage location created.'], 201);
    }

    public function update(Request $request, StorageLocation $storageLocation): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'adapter' => 'sometimes|in:local,s3',
            's3_bucket' => 'nullable|string',
            's3_region' => 'nullable|string',
            's3_key' => 'nullable|string',
            's3_secret' => 'nullable|string',
            's3_endpoint' => 'nullable|string',
            'local_path' => 'nullable|string',
            'is_default' => 'boolean',
        ]);

        if (!empty($validated['is_default']) && $validated['is_default']) {
            StorageLocation::where('is_default', true)->update(['is_default' => false]);
        }

        $storageLocation->update($validated);
        return response()->json(['data' => $storageLocation->fresh(), 'message' => 'Storage location updated.']);
    }

    public function destroy(StorageLocation $storageLocation): JsonResponse
    {
        $storageLocation->delete();
        return response()->json(['message' => 'Storage location deleted.']);
    }
}
