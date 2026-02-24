<?php

namespace App\Services\RulesEngine\Rules;

use App\Models\Media;
use App\Models\Station;
use App\Services\RulesEngine\RuleInterface;

class ExplicitContentRule implements RuleInterface
{
    /**
     * Blocks tracks marked as explicit when the rule is active.
     * Settings: ['block_explicit' => true]
     */
    public function evaluate(Station $station, Media $media, ?array $settings = null): bool
    {
        $blockExplicit = $settings['block_explicit'] ?? true;

        if (!$blockExplicit) {
            return true;
        }

        return !$media->is_explicit;
    }
}
