<?php

namespace App\Services\RulesEngine\Rules;

use App\Models\Media;
use App\Models\Station;
use App\Models\SongHistory;
use App\Services\RulesEngine\RuleInterface;
use Carbon\Carbon;

class ArtistSeparationRule implements RuleInterface
{
    /**
     * Settings expected:
     * ['minutes' => 60]
     */
    public function evaluate(Station $station, Media $media, ?array $settings = null): bool
    {
        $minutes = $settings['minutes'] ?? 60;
        
        if (!$media->artist || $minutes <= 0) {
            return true;
        }

        $thresholdTime = Carbon::now()->subMinutes($minutes);

        // Check if this exact artist string has played recently
        // In a more advanced system, we'd split "Features" and check individual artists
        $recentPlayCount = SongHistory::where('station_id', $station->id)
            ->where('artist', $media->artist)
            ->where('played_at', '>=', $thresholdTime)
            ->count();

        return $recentPlayCount === 0;
    }
}
