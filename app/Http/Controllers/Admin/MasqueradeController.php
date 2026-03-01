<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;
use App\Models\User;

class MasqueradeController extends Controller
{
    public function start(Request $request, User $user): JsonResponse
    {
        $admin = $request->user();
        if (!$admin->hasRole('Super Admin')) {
            return response()->json(['message' => 'Only super admins can masquerade.'], 403);
        }

        if ($user->id === $admin->id) {
            return response()->json(['message' => 'Cannot masquerade as yourself.'], 422);
        }

        // Store the original admin ID
        Session::put('masquerade_admin_id', $admin->id);
        Session::put('masquerade_admin_name', $admin->name);
        Auth::login($user);

        return response()->json([
            'message' => "Now impersonating {$user->name}.",
            'redirect' => '/dashboard',
        ]);
    }

    public function stop(Request $request): JsonResponse
    {
        $adminId = Session::pull('masquerade_admin_id');
        Session::forget('masquerade_admin_name');

        if (!$adminId) {
            return response()->json(['message' => 'Not masquerading.'], 400);
        }

        $admin = User::find($adminId);
        if ($admin) {
            Auth::login($admin);
        }

        return response()->json([
            'message' => 'Returned to your admin account.',
            'redirect' => '/dashboard',
        ]);
    }
}
