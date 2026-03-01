<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\DjAccount;
use App\Models\Station;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DjAccountController extends Controller
{
    public function index(Station $station): JsonResponse
    {
        return response()->json([
            'data' => $station->djAccounts()->orderBy('display_name')->get(),
        ]);
    }

    public function store(Request $request, Station $station): JsonResponse
    {
        $validated = $request->validate([
            'display_name' => 'required|string|max:255',
            'username' => 'required|string|max:255|alpha_dash',
            'is_active' => 'boolean',
        ]);

        $validated['password'] = Str::random(16);

        $djAccount = $station->djAccounts()->create($validated);

        return response()->json([
            'data' => $djAccount,
            'plain_password' => $validated['password'],
            'message' => 'DJ account created. Copy the password — it will not be shown again.',
        ], 201);
    }

    public function update(Request $request, Station $station, DjAccount $djAccount): JsonResponse
    {
        if ($djAccount->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'display_name' => 'sometimes|string|max:255',
            'username' => 'sometimes|string|max:255|alpha_dash',
            'is_active' => 'boolean',
        ]);

        $djAccount->update($validated);

        return response()->json(['data' => $djAccount, 'message' => 'DJ account updated.']);
    }

    public function resetPassword(Station $station, DjAccount $djAccount): JsonResponse
    {
        if ($djAccount->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $newPassword = Str::random(16);
        $djAccount->update(['password' => $newPassword]);

        return response()->json([
            'plain_password' => $newPassword,
            'message' => 'Password reset. Copy it now — it will not be shown again.',
        ]);
    }

    public function destroy(Station $station, DjAccount $djAccount): JsonResponse
    {
        if ($djAccount->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $djAccount->delete();

        return response()->json(['message' => 'DJ account deleted.']);
    }
}
