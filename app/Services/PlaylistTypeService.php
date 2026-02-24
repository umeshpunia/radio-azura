<?php

namespace App\Services;

use App\Models\Media;
use App\Models\Playlist;
use App\Models\Station;
use App\Models\SongHistory;
use App\Services\RulesEngine\RulesEngineService;

class PlaylistTypeService
{
    private RulesEngineService $rulesEngine;

    public function __construct(RulesEngineService $rulesEngine)
    {
        $this->rulesEngine = $rulesEngine;
    }

    /**
     * Get the next track from a playlist based on its type.
     */
    public function getNextTrack(Playlist $playlist, Station $station): ?Media
    {
        $mediaPool = $playlist->media;

        if ($mediaPool->isEmpty()) {
            return null;
        }

        $orderedMedia = match ($playlist->type) {
            'sequential' => $mediaPool->sortBy('pivot.sort_order'),
            'random' => $mediaPool->shuffle(),
            'jingle' => $mediaPool->shuffle(),
            default => $this->weightedShuffle($mediaPool), // 'default', 'rotation'
        };

        // Find the first track that passes the rules engine
        foreach ($orderedMedia as $media) {
            if ($this->rulesEngine->canPlay($station, $media)) {
                return $media;
            }
        }

        // Fallback: return first track if nothing passes rules
        return $mediaPool->first();
    }

    /**
     * Get the next track for sequential playlists using cursor position.
     */
    public function getNextSequentialTrack(Playlist $playlist, Station $station): ?Media
    {
        $mediaPool = $playlist->media->sortBy('pivot.sort_order');

        if ($mediaPool->isEmpty()) {
            return null;
        }

        // Find the last played track from this playlist
        $lastPlayed = SongHistory::where('station_id', $station->id)
            ->whereIn('media_id', $mediaPool->pluck('id'))
            ->orderByDesc('played_at')
            ->first();

        $startIndex = 0;
        if ($lastPlayed) {
            $lastIndex = $mediaPool->search(fn($m) => $m->id === $lastPlayed->media_id);
            if ($lastIndex !== false) {
                $startIndex = ($lastIndex + 1) % $mediaPool->count();
            }
        }

        // Cycle through from the cursor position
        $values = $mediaPool->values();
        for ($i = 0; $i < $values->count(); $i++) {
            $index = ($startIndex + $i) % $values->count();
            $media = $values[$index];
            if ($this->rulesEngine->canPlay($station, $media)) {
                return $media;
            }
        }

        return $values->first();
    }

    /**
     * Weighted random shuffle — higher pivot weight = higher chance of selection.
     */
    private function weightedShuffle($mediaPool): \Illuminate\Support\Collection
    {
        $weighted = [];
        foreach ($mediaPool as $media) {
            $weight = max(1, $media->pivot->weight ?? 1);
            for ($i = 0; $i < $weight; $i++) {
                $weighted[] = $media;
            }
        }

        shuffle($weighted);

        // Remove duplicates preserving first occurrence
        $seen = [];
        $result = [];
        foreach ($weighted as $media) {
            if (!in_array($media->id, $seen)) {
                $seen[] = $media->id;
                $result[] = $media;
            }
        }

        return collect($result);
    }

    /**
     * Check if a playlist is of an interrupt type that should override normal scheduling.
     */
    public function isInterruptType(Playlist $playlist): bool
    {
        return in_array($playlist->type, ['interrupt', 'emergency']);
    }
}
