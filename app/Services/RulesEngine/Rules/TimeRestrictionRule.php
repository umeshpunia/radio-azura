<?php

namespace App\Services\RulesEngine\Rules;

use App\Models\Media;
use App\Models\Station;
use App\Services\RulesEngine\RuleInterface;
use Carbon\Carbon;

class TimeRestrictionRule implements RuleInterface
{
    /**
     * Blocks certain genres/content during specified hours of the day.
     * Settings: ['blocked_hours' => [22,23,0,1,2,3], 'blocked_genres' => ['Explicit','Adult']]
     */
    public function evaluate(Station $station, Media $media, ?array $settings = null): bool
    {
        $blockedHours = $settings['blocked_hours'] ?? [];
        $blockedGenres = array_map('strtolower', $settings['blocked_genres'] ?? []);

        if (empty($blockedHours) || empty($blockedGenres)) {
            return true;
        }

        $now = Carbon::now($station->timezone ?? 'UTC');
        $currentHour = (int) $now->format('G');

        if (!in_array($currentHour, $blockedHours)) {
            return true; // Not in a blocked hour
        }

        $mediaGenre = strtolower($media->genre ?? '');
        return !in_array($mediaGenre, $blockedGenres);
    }
}
