<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ApiKey;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ApiKeyController extends Controller
{
    public function index(): JsonResponse
    {
        $keys = ApiKey::with('creator:id,name')
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['data' => $keys]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'expires_at' => 'nullable|date|after:now',
        ]);

        $plainKey = ApiKey::generateKey();

        $apiKey = ApiKey::create([
            'name' => $validated['name'],
            'key' => $plainKey,
            'created_by' => auth()->id(),
            'expires_at' => $validated['expires_at'] ?? null,
        ]);

        // Return the plain key ONLY once at creation time
        return response()->json([
            'data' => $apiKey,
            'plain_key' => $plainKey,
            'message' => 'API key created. Copy the key now — it will not be shown again.',
        ], 201);
    }

    public function revoke(ApiKey $apiKey): JsonResponse
    {
        $apiKey->update(['is_active' => false]);

        return response()->json(['message' => 'API key revoked.']);
    }

    public function destroy(ApiKey $apiKey): JsonResponse
    {
        $apiKey->delete();

        return response()->json(['message' => 'API key deleted.']);
    }
}
