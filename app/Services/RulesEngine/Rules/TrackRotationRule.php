<?php

namespace App\Services\RulesEngine\Rules;

use App\Models\Media;
use App\Models\Station;
use App\Models\SongHistory;
use App\Services\RulesEngine\RuleInterface;
use Carbon\Carbon;

class TrackRotationRule implements RuleInterface
{
    /**
     * Settings expected:
     * ['minutes' => 120]
     */
    public function evaluate(Station $station, Media $media, ?array $settings = null): bool
    {
        $minutes = $settings['minutes'] ?? 120; // Default 2 hours separation for the same track
        
        if ($minutes <= 0) {
            return true;
        }

        $thresholdTime = Carbon::now()->subMinutes($minutes);

        $recentPlayCount = SongHistory::where('station_id', $station->id)
            ->where('media_id', $media->id)
            ->where('played_at', '>=', $thresholdTime)
            ->count();

        return $recentPlayCount === 0;
    }
}
