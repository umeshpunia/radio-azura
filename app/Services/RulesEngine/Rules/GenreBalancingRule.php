<?php

namespace App\Services\RulesEngine\Rules;

use App\Models\Media;
use App\Models\Station;
use App\Models\SongHistory;
use App\Services\RulesEngine\RuleInterface;

class GenreBalancingRule implements RuleInterface
{
    /**
     * Prevents too many consecutive tracks of the same genre.
     * Settings: ['max_consecutive' => 3]
     */
    public function evaluate(Station $station, Media $media, ?array $settings = null): bool
    {
        $maxConsecutive = $settings['max_consecutive'] ?? 3;

        if (!$media->genre || $maxConsecutive <= 0) {
            return true;
        }

        $recentTracks = SongHistory::where('station_id', $station->id)
            ->orderByDesc('played_at')
            ->limit($maxConsecutive)
            ->get();

        if ($recentTracks->count() < $maxConsecutive) {
            return true;
        }

        // Check if all recent tracks share the same genre as the candidate
        $allSameGenre = $recentTracks->every(function ($history) use ($media) {
            $historyMedia = \App\Models\Media::find($history->media_id);
            return $historyMedia && strtolower($historyMedia->genre ?? '') === strtolower($media->genre);
        });

        return !$allSameGenre;
    }
}
