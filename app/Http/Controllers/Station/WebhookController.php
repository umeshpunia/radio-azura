<?php

namespace App\Http\Controllers\Station;

use App\Http\Controllers\Controller;
use App\Models\Station;
use App\Models\Webhook;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebhookController extends Controller
{
    /**
     * List all webhooks for a station.
     */
    public function index(Station $station): JsonResponse
    {
        return response()->json([
            'data' => $station->webhooks()->get(['id', 'name', 'url', 'events', 'is_active'])
        ]);
    }

    /**
     * Store a new webhook.
     */
    public function store(Request $request, Station $station): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'url' => 'required|url|max:500',
            'secret' => 'nullable|string|max:255',
            'events' => 'required|array',
            'events.*' => 'string|in:song.changed,dj.connected,dj.disconnected,station.started,station.stopped',
            'is_active' => 'boolean',
        ]);

        // Auto-generate signing secret if not provided
        if (empty($validated['secret'])) {
            $validated['secret'] = Webhook::generateSecret();
        }

        $webhook = $station->webhooks()->create($validated);

        // Return the secret ONCE at creation time
        return response()->json([
            'data' => $webhook,
            'signing_secret' => $validated['secret'],
            'message' => 'Webhook created. Copy the signing secret now — it will not be shown again.',
        ]);
    }

    /**
     * Update a webhook.
     */
    public function update(Request $request, Station $station, Webhook $webhook): JsonResponse
    {
        if ($webhook->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'url' => 'sometimes|url|max:500',
            'secret' => 'nullable|string|max:255',
            'events' => 'sometimes|array',
            'events.*' => 'string|in:song.changed,dj.connected,dj.disconnected,station.started,station.stopped',
            'is_active' => 'boolean',
        ]);

        $webhook->update($validated);

        return response()->json(['data' => $webhook, 'message' => 'Webhook updated successfully']);
    }

    /**
     * Delete a webhook.
     */
    public function destroy(Station $station, Webhook $webhook): JsonResponse
    {
        if ($webhook->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $webhook->delete();

        return response()->json(['message' => 'Webhook deleted successfully']);
    }

    /**
     * Test a webhook delivery.
     */
    public function test(Station $station, Webhook $webhook, \App\Services\WebhookService $webhookService): JsonResponse
    {
        if ($webhook->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $webhookService->dispatch($station, 'station.started', [
            'status' => 'test_success',
            'message' => 'This is a test webhook from Radio Azura.',
        ]);

        return response()->json(['message' => 'Test payload dispatched to webhook']);
    }

    /**
     * Regenerate a webhook signing secret.
     */
    public function regenerateSecret(Station $station, Webhook $webhook): JsonResponse
    {
        if ($webhook->station_id !== $station->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $newSecret = Webhook::generateSecret();
        $webhook->update(['secret' => $newSecret]);

        return response()->json([
            'signing_secret' => $newSecret,
            'message' => 'Signing secret regenerated. Copy it now — it will not be shown again.',
        ]);
    }
}
