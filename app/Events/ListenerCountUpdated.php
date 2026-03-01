<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ListenerCountUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public string $stationId,
        public int $count,
    ) {}

    public function broadcastOn(): array
    {
        return [
            new Channel("station.{$this->stationId}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'listeners.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'station_id' => $this->stationId,
            'count' => $this->count,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
