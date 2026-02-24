<?php

namespace App\Services\RulesEngine;

use App\Models\Media;
use App\Models\Station;
use App\Models\StationPlaybackRule;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Evaluates whether a track is legally allowed to play based on station rules.
 */
class RulesEngineService
{
    /**
     * @var RuleInterface[]
     */
    private array $rules = [];

    public function __construct()
    {
        // Load available rules
        $this->rules = [
            'artist_separation' => new Rules\ArtistSeparationRule(),
            'track_rotation' => new Rules\TrackRotationRule(),
            'genre_balancing' => new Rules\GenreBalancingRule(),
            'time_restriction' => new Rules\TimeRestrictionRule(),
            'explicit_content' => new Rules\ExplicitContentRule(),
            'jingle_spacing' => new Rules\JingleSpacingRule(),
        ];
    }

    /**
     * Evaluate if a given media item can play right now on the station.
     */
    public function canPlay(Station $station, Media $media): bool
    {
        // Load this station's active rules from DB
        $activeRules = StationPlaybackRule::where('station_id', $station->id)
            ->where('is_active', true)
            ->get();

        if ($activeRules->isEmpty()) {
            return true; // No rules, anything goes
        }

        foreach ($activeRules as $ruleConfig) {
            $ruleName = $ruleConfig->rule_name;
            if (isset($this->rules[$ruleName])) {
                $rule = $this->rules[$ruleName];
                // If any rule fails, the track cannot play
                if (!$rule->evaluate($station, $media, $ruleConfig->settings)) {
                    return false;
                }
            }
        }

        return true;
    }
}
