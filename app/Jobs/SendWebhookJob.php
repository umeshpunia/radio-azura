<?php

namespace App\Jobs;

use App\Models\Webhook;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SendWebhookJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * The number of times the job may be attempted.
     */
    public int $tries = 3;

    public function __construct(
        public Webhook $webhook,
        public array $payload
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        if (!$this->webhook->is_active) {
            return;
        }

        $jsonPayload = json_encode($this->payload);
        
        $request = Http::timeout(10)->asJson();

        // If a secret is provided, compute an HMAC SHA256 signature for verification
        if ($this->webhook->secret) {
            $signature = hash_hmac('sha256', $jsonPayload, $this->webhook->secret);
            $request->withHeaders([
                'X-RadioAzura-Signature' => $signature,
            ]);
        }

        try {
            $response = $request->post($this->webhook->url, $this->payload);

            if ($response->failed()) {
                Log::warning("Webhook HTTP {$response->status()} to {$this->webhook->url}", [
                    'response' => $response->body()
                ]);
                $this->release(60); // Retry after 60 seconds
            }
        } catch (\Exception $e) {
            Log::error("Webhook delivery failed to {$this->webhook->url}: {$e->getMessage()}");
            $this->release(60);
        }
    }
}
