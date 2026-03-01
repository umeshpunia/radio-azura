<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NowPlayingUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public string $stationId,
        public array $nowPlaying,
        public int $listenerCount,
    ) {}

    public function broadcastOn(): array
    {
        return [
            new Channel("station.{$this->stationId}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'now-playing.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'station_id' => $this->stationId,
            'now_playing' => $this->nowPlaying,
            'listeners' => $this->listenerCount,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
