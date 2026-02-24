<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route('dashboard');
    }
    return redirect()->route('login');
})->name('home');

Route::middleware(['auth', 'verified', 'check.expiry'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::middleware(['role:Super Admin|Admin'])->prefix('admin')->group(function () {
        // Shared Admin/Super Admin accessible routes
        Route::get('/media', [App\Http\Controllers\MediaController::class, 'index'])->name('admin.media.index');
        Route::post('/media', [App\Http\Controllers\MediaController::class, 'store'])->name('admin.media.store');
        Route::delete('/media/{media}', [App\Http\Controllers\MediaController::class, 'destroy'])->name('admin.media.destroy');
        Route::post('/media/{media}/playlist', [App\Http\Controllers\MediaController::class, 'addToPlaylist'])->name('admin.media.add_to_playlist');
        Route::get('/media/{media}/stream', [App\Http\Controllers\MediaController::class, 'stream'])->name('admin.media.stream');
        
        Route::get('/playlists', [App\Http\Controllers\PlaylistController::class, 'index'])->name('admin.playlists.index');

        // Super Admin ONLY Routes
        Route::middleware(['role:Super Admin'])->group(function () {
            Route::get('/users', [App\Http\Controllers\UserController::class, 'index'])->name('super_admin.users.index');
            Route::post('/users', [App\Http\Controllers\UserController::class, 'store'])->name('super_admin.users.store');
            Route::put('/users/{user}', [App\Http\Controllers\UserController::class, 'update'])->name('super_admin.users.update');
            Route::delete('/users/{user}', [App\Http\Controllers\UserController::class, 'destroy'])->name('super_admin.users.destroy');
            Route::post('/users/{user}/reset-password', [App\Http\Controllers\UserController::class, 'resetPassword'])->name('super_admin.users.reset-password');
            Route::post('/users/{user}/block', [App\Http\Controllers\UserController::class, 'block'])->name('super_admin.users.block');
            Route::get('/teams/{admin}', [App\Http\Controllers\UserController::class, 'teamMembers'])->name('super_admin.users.team');
            Route::get('/mount-points', [App\Http\Controllers\Admin\MountPointController::class, 'index'])->name('super_admin.mount_points.index');
            Route::get('/status', function () { return Inertia::render('Admin/ServiceStatus'); })->name('super_admin.status');
            Route::get('/email-logs', [App\Http\Controllers\Admin\EmailLogController::class, 'index'])->name('super_admin.email_logs.index');
            Route::get('/logs', function () { return Inertia::render('Admin/LogViewer'); })->name('super_admin.logs');
            Route::get('/api-keys', function () { return Inertia::render('Admin/ApiKeys'); })->name('super_admin.api_keys');
        });
    });

    // Admin (Radio Owner) Routes
    Route::middleware(['role_or_permission:Admin|manage_stations'])->prefix('station')->name('station.')->group(function () {
        Route::get('/team', [App\Http\Controllers\UserController::class, 'index'])->name('team.index');
        Route::post('/team', [App\Http\Controllers\UserController::class, 'store'])->name('team.store');
        Route::put('/team/{user}', [App\Http\Controllers\UserController::class, 'update'])->name('team.update');
        Route::delete('/team/{user}', [App\Http\Controllers\UserController::class, 'destroy'])->name('team.destroy');
        Route::get('/manage', [App\Http\Controllers\StationController::class, 'index'])->name('manage');
        Route::post('/manage', [App\Http\Controllers\StationController::class, 'store'])->name('store');
        Route::get('/{station}', [App\Http\Controllers\StationController::class, 'show'])->name('show');
        Route::put('/{station}', [App\Http\Controllers\StationController::class, 'update'])->name('update');
        Route::delete('/{station}', [App\Http\Controllers\StationController::class, 'destroy'])->name('destroy');
        Route::get('/{station}/media', function (\App\Models\Station $station) { 
            return Inertia\Inertia::render('Station/Media', ['station' => $station]); 
        })->name('media');
        Route::get('/{station}/playlists', function (\App\Models\Station $station) { 
            return Inertia\Inertia::render('Station/Playlists', ['station' => $station]); 
        })->name('playlists');
        Route::get('/{station}/playlists/{playlist}', function (\App\Models\Station $station, \App\Models\Playlist $playlist) { 
            return Inertia\Inertia::render('Station/PlaylistShow', [
                'station' => $station,
                'playlist_id' => $playlist->id 
            ]); 
        })->name('playlists.show');
        Route::get('/{station}/schedules', function (\App\Models\Station $station) { 
            return Inertia\Inertia::render('Station/Schedules', ['station' => $station]); 
        })->name('schedules');
        Route::get('/{station}/webhooks', function (\App\Models\Station $station) { 
            return Inertia\Inertia::render('Station/Webhooks', ['station' => $station]); 
        })->name('webhooks');
        Route::get('/{station}/reports', function (\App\Models\Station $station) { 
            return Inertia\Inertia::render('Station/Reports', ['station' => $station]); 
        })->name('reports');
        Route::get('/{station}/programs', function (\App\Models\Station $station) { 
            return Inertia\Inertia::render('Station/Programs', ['station' => $station]); 
        })->name('programs');
        
        // Listener Requests
        Route::get('/{station}/requests', [\App\Http\Controllers\RequestController::class, 'index'])->name('requests');
        Route::post('/{station}/requests/{songRequest}/approve', [\App\Http\Controllers\RequestController::class, 'approve'])->name('requests.approve');
        Route::post('/{station}/requests/{songRequest}/reject', [\App\Http\Controllers\RequestController::class, 'reject'])->name('requests.reject');
    });

    // API Routes for Dashboard
    Route::prefix('api')->name('api.')->group(function () {
        Route::middleware(['role_or_permission:Admin|manage_stations'])->prefix('stations/{station}')->name('stations.')->group(function () {
            Route::get('/media', [App\Http\Controllers\Api\MediaController::class, 'index'])->name('media.index');
            Route::post('/media', [App\Http\Controllers\Api\MediaController::class, 'store'])->name('media.store');
            Route::delete('/media/{media}', [App\Http\Controllers\Api\MediaController::class, 'destroy'])->name('media.destroy');

            // Playlists
            Route::get('/playlists', [App\Http\Controllers\Api\PlaylistController::class, 'index'])->name('playlists.index');
            Route::get('/playlists/{playlist}', [App\Http\Controllers\Api\PlaylistController::class, 'show'])->name('playlists.show');
            Route::post('/playlists', [App\Http\Controllers\Api\PlaylistController::class, 'store'])->name('playlists.store');
            Route::put('/playlists/{playlist}', [App\Http\Controllers\Api\PlaylistController::class, 'update'])->name('playlists.update');
            Route::delete('/playlists/{playlist}', [App\Http\Controllers\Api\PlaylistController::class, 'destroy'])->name('playlists.destroy');
            
            // Playlist Media Pivot
            Route::post('/playlists/{playlist}/media', [App\Http\Controllers\Api\PlaylistController::class, 'attachMedia'])->name('playlists.media.attach');
            Route::post('/playlists/{playlist}/media/reorder', [App\Http\Controllers\Api\PlaylistController::class, 'reorderMedia'])->name('playlists.media.reorder');
            Route::delete('/playlists/{playlist}/media/{mediaId}', [App\Http\Controllers\Api\PlaylistController::class, 'detachMedia'])->name('playlists.media.detach');

            // Schedules
            Route::get('/schedules', [App\Http\Controllers\Api\ScheduleController::class, 'index'])->name('schedules.index');
            Route::post('/schedules/conflicts', [App\Http\Controllers\Api\ScheduleController::class, 'checkConflicts'])->name('schedules.conflicts');
            Route::post('/schedules', [App\Http\Controllers\Api\ScheduleController::class, 'store'])->name('schedules.store');
            Route::put('/schedules/{schedule}', [App\Http\Controllers\Api\ScheduleController::class, 'update'])->name('schedules.update');
            Route::delete('/schedules/{schedule}', [App\Http\Controllers\Api\ScheduleController::class, 'destroy'])->name('schedules.destroy');

            // Webhooks
            Route::get('/webhooks', [\App\Http\Controllers\Station\WebhookController::class, 'index'])->name('webhooks.index');
            Route::post('/webhooks', [\App\Http\Controllers\Station\WebhookController::class, 'store'])->name('webhooks.store');
            Route::put('/webhooks/{webhook}', [\App\Http\Controllers\Station\WebhookController::class, 'update'])->name('webhooks.update');
            Route::delete('/webhooks/{webhook}', [\App\Http\Controllers\Station\WebhookController::class, 'destroy'])->name('webhooks.destroy');
            Route::post('/webhooks/{webhook}/test', [\App\Http\Controllers\Station\WebhookController::class, 'test'])->name('webhooks.test');
            Route::post('/webhooks/{webhook}/regenerate-secret', [\App\Http\Controllers\Station\WebhookController::class, 'regenerateSecret'])->name('webhooks.regenerate-secret');

            // Reports
            Route::get('/reports/compliance', [\App\Http\Controllers\Station\ReportController::class, 'complianceExport'])->name('reports.compliance');

            // Programs
            Route::get('/programs', [\App\Http\Controllers\Station\ProgramController::class, 'index'])->name('programs.index');
            Route::post('/programs', [\App\Http\Controllers\Station\ProgramController::class, 'store'])->name('programs.store');
            Route::put('/programs/{program}', [\App\Http\Controllers\Station\ProgramController::class, 'update'])->name('programs.update');
            Route::delete('/programs/{program}', [\App\Http\Controllers\Station\ProgramController::class, 'destroy'])->name('programs.destroy');
        });

        // Admin Log Viewer API (Super Admin only)
        Route::middleware(['role:Super Admin'])->prefix('admin')->name('admin.')->group(function () {
            Route::get('/logs', [\App\Http\Controllers\Admin\LogViewerController::class, 'index'])->name('logs.index');
            Route::get('/logs/show', [\App\Http\Controllers\Admin\LogViewerController::class, 'show'])->name('logs.show');

            // API Key Management
            Route::get('/api-keys', [\App\Http\Controllers\Admin\ApiKeyController::class, 'index'])->name('api_keys.index');
            Route::post('/api-keys', [\App\Http\Controllers\Admin\ApiKeyController::class, 'store'])->name('api_keys.store');
            Route::post('/api-keys/{apiKey}/revoke', [\App\Http\Controllers\Admin\ApiKeyController::class, 'revoke'])->name('api_keys.revoke');
            Route::delete('/api-keys/{apiKey}', [\App\Http\Controllers\Admin\ApiKeyController::class, 'destroy'])->name('api_keys.destroy');
        });
    });
});

// Internal API for Liquidsoap core
Route::prefix('api/internal')->group(function () {
    Route::get('/{station}/next-song', [\App\Http\Controllers\Api\Internal\LiquidsoapController::class, 'nextSong']);
});

// Listener Public Endpoints
Route::get('/listen/{stationId}', [\App\Http\Controllers\PublicStationController::class, 'show'])->name('public.station.show');
Route::get('/listen/{stationId}/embed', [\App\Http\Controllers\PublicStationController::class, 'embed'])->name('public.station.embed');
Route::get('/api/public/stations/{station}/now-playing', [\App\Http\Controllers\Api\Public\NowPlayingController::class, 'show'])->name('api.public.now-playing');
Route::post('/api/public/stations/{station}/heartbeat', [\App\Http\Controllers\Api\Public\ListenerAnalyticsController::class, 'heartbeat'])->name('api.public.heartbeat');

// Requests
Route::get('/api/public/stations/{station}/requests/search', [\App\Http\Controllers\Api\Public\RequestController::class, 'search'])->name('api.public.requests.search');
Route::post('/api/public/stations/{station}/requests', [\App\Http\Controllers\Api\Public\RequestController::class, 'store'])->name('api.public.requests.store');

// API V1 (Public — requires API key)
Route::prefix('api/v1')->middleware('validate.api_key')->name('api.v1.')->group(function () {
    Route::get('/stations', [\App\Http\Controllers\Api\V1\PublicApiController::class, 'index'])->name('stations.index');
    Route::get('/stations/{station}', [\App\Http\Controllers\Api\V1\PublicApiController::class, 'show'])->name('stations.show');
    Route::get('/stations/{station}/now-playing', [\App\Http\Controllers\Api\V1\PublicApiController::class, 'nowPlaying'])->name('stations.now-playing');
});

// Email open tracking pixel
Route::get('/email/track/{token}', [\App\Http\Controllers\EmailTrackingController::class, 'track'])->name('email.track');

require __DIR__.'/settings.php';
