<?php

namespace App\Services;

use App\Models\Station;
use App\Jobs\SendWebhookJob;
use App\Notifications\SongChangedNotification;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;

class WebhookService
{
    /**
     * Dispatch a webhook event to all active webhooks subscribed to it.
     */
    public function dispatch(Station $station, string $event, array $payload): void
    {
        $webhooks = $station->webhooks()->where('is_active', true)->get();

        foreach ($webhooks as $webhook) {
            // Check if the webhook is subscribed to this event
            if (!in_array($event, $webhook->events)) {
                continue;
            }

            // Standardize payload wrapper
            $fullPayload = [
                'event'      => $event,
                'station_id' => $station->id,
                'timestamp'  => now()->toIso8601String(),
                'data'       => $payload,
            ];

            // Queue the job to send the webhook
            SendWebhookJob::dispatch($webhook, $fullPayload);
            Log::info("Dispatched webhook job for station {$station->name}, event: {$event}");
        }

        // Email notification on song change
        if ($event === 'song.changed' && $station->notify_on_song_change && !empty($station->notification_emails)) {
            $title = $payload['title'] ?? $payload['song'] ?? 'Unknown';
            $artist = $payload['artist'] ?? 'Unknown Artist';
            $notification = new SongChangedNotification($station, $title, $artist);

            foreach ($station->notification_emails as $email) {
                try {
                    Notification::route('mail', $email)->notify($notification);
                } catch (\Exception $e) {
                    Log::warning("Failed to send song change email to {$email}: {$e->getMessage()}");
                }
            }
        }
    }
}
