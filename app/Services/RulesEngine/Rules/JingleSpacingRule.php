<?php

namespace App\Services\RulesEngine\Rules;

use App\Models\Media;
use App\Models\Station;
use App\Models\SongHistory;
use App\Services\RulesEngine\RuleInterface;
use Carbon\Carbon;

class JingleSpacingRule implements RuleInterface
{
    /**
     * Enforces minimum time gap between jingle-type tracks.
     * Settings: ['min_gap_minutes' => 15]
     */
    public function evaluate(Station $station, Media $media, ?array $settings = null): bool
    {
        $minGapMinutes = $settings['min_gap_minutes'] ?? 15;

        if ($minGapMinutes <= 0) {
            return true;
        }

        // Check if this media belongs to a jingle-type playlist
        $isJingle = $media->playlists()
            ->where('station_id', $station->id)
            ->where('type', 'jingle')
            ->exists();

        if (!$isJingle) {
            return true; // Not a jingle, rule doesn't apply
        }

        $thresholdTime = Carbon::now()->subMinutes($minGapMinutes);

        // Check if any jingle has played recently
        $recentJingleCount = SongHistory::where('station_id', $station->id)
            ->where('played_at', '>=', $thresholdTime)
            ->whereHas('media', function ($query) use ($station) {
                $query->whereHas('playlists', function ($q) use ($station) {
                    $q->where('station_id', $station->id)->where('type', 'jingle');
                });
            })
            ->count();

        return $recentJingleCount === 0;
    }
}
