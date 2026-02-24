<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\ListenerSession;
use App\Models\Station;
use Illuminate\Http\Request;

class ListenerAnalyticsController extends Controller
{
    /**
     * Handle heartbeat pings from the web player or Icecast webhooks.
     */
    public function heartbeat(Request $request, Station $station)
    {
        $validated = $request->validate([
            'session_id' => 'nullable|uuid', // If this is a continuing session
            'action' => 'required|in:connect,ping,disconnect'
        ]);

        $ip = $request->ip();
        $userAgent = $request->userAgent();

        if ($validated['action'] === 'connect') {
            $session = ListenerSession::create([
                'station_id' => $station->id,
                'ip_address' => $ip,
                'user_agent' => $userAgent,
                'started_at' => now(),
            ]);

            return response()->json(['session_id' => $session->id]);
        }

        // For ping & disconnect, we need a session ID
        if (empty($validated['session_id'])) {
            return response()->json(['error' => 'Missing session_id for this action'], 400);
        }

        $session = ListenerSession::where('id', $validated['session_id'])
            ->where('station_id', $station->id)
            ->first();

        if (!$session) {
            return response()->json(['error' => 'Session not found'], 404);
        }

        if ($validated['action'] === 'ping') {
            // Just touching it proves it's alive, but we won't set ended_at until disconnect or prune job
            $session->updated_at = now();
            // Calculate running duration
            $session->duration_seconds = $session->started_at->diffInSeconds(now());
            $session->save();
        } elseif ($validated['action'] === 'disconnect') {
            $session->ended_at = now();
            $session->duration_seconds = $session->started_at->diffInSeconds(now());
            $session->save();
        }

        return response()->json(['success' => true]);
    }
}
