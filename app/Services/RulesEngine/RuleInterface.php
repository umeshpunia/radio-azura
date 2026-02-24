<?php

namespace App\Services\RulesEngine;

use App\Models\Media;
use App\Models\Station;

interface RuleInterface
{
    /**
     * Evaluate if the media is allowed to play.
     * Returns true if allowed, false if rejected.
     */
    public function evaluate(Station $station, Media $media, ?array $settings = null): bool;
}
