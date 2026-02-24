<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// === Phase 6: Scheduled Tasks ===

// 6.1 — Health check & self-healing (every minute)
Schedule::job(new \App\Jobs\StreamHealthCheckJob)->everyMinute();

// 6.3 — Automated cleanup (daily at 3:00 AM)
Schedule::command('radio:cleanup')->dailyAt('03:00');

// 6.4 — Automated backup (daily at 2:00 AM)
Schedule::command('radio:backup')->dailyAt('02:00');

// 6.7 — Rotate stream keys (weekly on Sunday at 4:00 AM)
Schedule::command('radio:rotate-keys')->weeklyOn(0, '04:00');

// 5.4 — Prune old song history (daily at 3:30 AM)
Schedule::command('radio:prune-history', ['--days=90'])->dailyAt('03:30');
