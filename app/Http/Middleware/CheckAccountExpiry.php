<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAccountExpiry
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user) {
            // Check if the individual user is blocked
            if (!$user->is_active) {
                if ($request->expectsJson()) {
                    return response()->json(['message' => 'Account blocked.'], 403);
                }
                auth()->logout();
                return redirect()->route('login')->with('error', 'Your account has been suspended by the administrator.');
            }

            $adminId = null;
            
            if ($user->hasRole('Admin')) {
                $adminId = $user->id;
            } elseif ($user->hasRole('Team Member') && $user->admin_id) {
                $adminId = $user->admin_id;
            }
            
            if ($adminId) {
                $quota = \App\Models\AdminQuota::where('user_id', $adminId)->first();
                if ($quota && $quota->expires_at && \Carbon\Carbon::parse($quota->expires_at)->isPast()) {
                    if ($request->expectsJson()) {
                        return response()->json(['message' => 'Account expired.'], 403);
                    }
                    auth()->logout();
                    return redirect()->route('login')->with('error', 'The account has expired. Please contact support.');
                }
            }
        }

        return $next($request);
    }
}
