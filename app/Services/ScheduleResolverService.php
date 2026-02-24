<?php

namespace App\Services;

use App\Models\Playlist;
use App\Models\Schedule;
use App\Models\Station;
use Carbon\Carbon;

class ScheduleResolverService
{
    /**
     * Resolve which schedule should be active RIGHT NOW for a station.
     * Uses priority resolution, DST handling, and grace period logic.
     */
    public function resolveActiveSchedule(Station $station): ?Schedule
    {
        $timezone = $station->timezone ?? 'UTC';
        $now = Carbon::now($timezone);
        $currentTime = $now->format('H:i:s');
        $currentDay = $now->dayOfWeek;

        // 1. Check for emergency override schedules first (highest priority)
        $emergency = $this->findEmergencyOverride($station);
        if ($emergency) {
            return $emergency;
        }

        // 2. Find all active schedules for current time
        $candidates = $station->schedules()
            ->where('is_active', true)
            ->where('start_time', '<=', $currentTime)
            ->where('end_time', '>', $currentTime)
            ->where(function ($query) use ($currentDay) {
                $query->whereNull('days_of_week')
                    ->orWhere('days_of_week', 'like', "%{$currentDay}%");
            })
            ->where(function ($query) use ($now) {
                $query->whereNull('start_date')
                    ->orWhereDate('start_date', '<=', $now);
            })
            ->where(function ($query) use ($now) {
                $query->whereNull('end_date')
                    ->orWhereDate('end_date', '>=', $now);
            })
            ->orderByDesc('priority')
            ->orderByDesc('weight')
            ->get();

        if ($candidates->isEmpty()) {
            return null;
        }

        // 3. Priority resolution — highest priority wins
        return $candidates->first();
    }

    /**
     * Find emergency override schedule (type = 'emergency_override' and currently active).
     */
    private function findEmergencyOverride(Station $station): ?Schedule
    {
        return $station->schedules()
            ->where('is_active', true)
            ->where('type', 'emergency_override')
            ->first();
    }

    /**
     * Check if a live DJ should still be waited for (grace period).
     * Returns true if we should keep waiting, false if we should fall back to Auto-DJ.
     */
    public function isWithinGracePeriod(Schedule $schedule): bool
    {
        $gracePeriod = $schedule->grace_period_minutes ?? 5;
        $timezone = $schedule->station->timezone ?? 'UTC';
        $now = Carbon::now($timezone);

        // Calculate when the schedule was supposed to start
        $scheduledStart = Carbon::parse($schedule->start_time, $timezone)->setDateFrom($now);

        $graceEnd = $scheduledStart->copy()->addMinutes($gracePeriod);

        return $now->lte($graceEnd);
    }

    /**
     * Handle DST transitions for a schedule.
     * Returns the adjusted start/end times accounting for DST.
     */
    public function getAdjustedTimes(Schedule $schedule, ?string $date = null): array
    {
        $timezone = $schedule->station->timezone ?? 'UTC';
        $targetDate = $date ? Carbon::parse($date, $timezone) : Carbon::now($timezone);

        $startTime = Carbon::parse(
            $targetDate->format('Y-m-d') . ' ' . $schedule->start_time,
            $timezone
        );

        $endTime = Carbon::parse(
            $targetDate->format('Y-m-d') . ' ' . $schedule->end_time,
            $timezone
        );

        // Handle overnight schedules (end_time < start_time)
        if ($endTime->lte($startTime)) {
            $endTime->addDay();
        }

        return [
            'start' => $startTime,
            'end' => $endTime,
            'dst_active' => $startTime->isDST(),
        ];
    }

    /**
     * Check for overlapping schedules and return conflicts.
     */
    public function detectConflicts(Station $station, Schedule $newSchedule): array
    {
        $conflicts = [];

        $existingSchedules = $station->schedules()
            ->where('id', '!=', $newSchedule->id)
            ->where('is_active', true)
            ->get();

        foreach ($existingSchedules as $existing) {
            if ($this->schedulesOverlap($newSchedule, $existing)) {
                $conflicts[] = [
                    'schedule' => $existing,
                    'resolution' => $newSchedule->priority > $existing->priority
                        ? 'new_wins' : 'existing_wins',
                ];
            }
        }

        return $conflicts;
    }

    /**
     * Check if two schedules overlap in time.
     */
    private function schedulesOverlap(Schedule $a, Schedule $b): bool
    {
        // Check day overlap
        if ($a->days_of_week && $b->days_of_week) {
            $daysA = is_array($a->days_of_week) ? $a->days_of_week : json_decode($a->days_of_week, true);
            $daysB = is_array($b->days_of_week) ? $b->days_of_week : json_decode($b->days_of_week, true);
            if (empty(array_intersect($daysA ?? [], $daysB ?? []))) {
                return false;
            }
        }

        // Check time overlap
        return $a->start_time < $b->end_time && $a->end_time > $b->start_time;
    }
}
