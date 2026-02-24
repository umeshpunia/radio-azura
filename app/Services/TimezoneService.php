<?php

namespace App\Services;

use App\Models\Station;
use Carbon\Carbon;

class TimezoneService
{
    /**
     * Get the current local time for a given station.
     */
    public function getStationLocalTime(Station $station): Carbon
    {
        return Carbon::now($station->timezone);
    }

    /**
     * Convert a local station time to UTC.
     */
    public function convertToUtc(Station $station, Carbon $localTime): Carbon
    {
        return $localTime->setTimezone('UTC');
    }

    /**
     * Convert UTC time to station's local time.
     */
    public function convertToLocal(Station $station, Carbon $utcTime): Carbon
    {
        return $utcTime->setTimezone($station->timezone);
    }
    
    /**
     * Calculate seconds remaining until the next hour in the station's timezone.
     * Useful for scheduling top-of-hour tasks.
     */
    public function secondsUntilNextHour(Station $station): int
    {
        $local = $this->getStationLocalTime($station);
        $nextHour = $local->copy()->addHour()->startOfHour();
        return $local->diffInSeconds($nextHour);
    }
}
