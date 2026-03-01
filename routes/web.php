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
    Route::get('/dashboard', [App\Http\Controllers\DashboardController::class, '__invoke'])->name('dashboard');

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
            Route::post('/mount-points', [App\Http\Controllers\Admin\MountPointController::class, 'store'])->name('super_admin.mount_points.store');
            Route::put('/mount-points/{mountPoint}', [App\Http\Controllers\Admin\MountPointController::class, 'update'])->name('super_admin.mount_points.update');
            Route::delete('/mount-points/{mountPoint}', [App\Http\Controllers\Admin\MountPointController::class, 'destroy'])->name('super_admin.mount_points.destroy');
            Route::get('/status', function () { return Inertia::render('Admin/ServiceStatus'); })->name('super_admin.status');
            Route::get('/email-logs', [App\Http\Controllers\Admin\EmailLogController::class, 'index'])->name('super_admin.email_logs.index');
            Route::get('/logs', function () { return Inertia::render('Admin/LogViewer'); })->name('super_admin.logs');
            Route::get('/api-keys', function () { return Inertia::render('Admin/ApiKeys'); })->name('super_admin.api_keys');
            Route::get('/branding', function () { return Inertia::render('Admin/Branding'); })->name('super_admin.branding');
            Route::get('/storage-locations', function () { return Inertia::render('Admin/StorageLocations'); })->name('super_admin.storage_locations');
            Route::get('/relays', function () { return Inertia::render('Admin/Relays'); })->name('super_admin.relays');
            Route::get('/webhook-presets', function () { return Inertia::render('Admin/WebhookPresets'); })->name('super_admin.webhook_presets');
            Route::get('/widget-builder', function () { return Inertia::render('Admin/WidgetBuilder'); })->name('super_admin.widget_builder');
            Route::get('/rate-limiting', function () { return Inertia::render('Admin/RateLimiting'); })->name('super_admin.rate_limiting');
            Route::get('/analytics', function () { return Inertia::render('Admin/Analytics'); })->name('super_admin.analytics');
            Route::get('/geo-analytics', function () { return Inertia::render('Admin/GeoAnalytics'); })->name('super_admin.geo_analytics');
            Route::get('/backups', function () { return Inertia::render('Admin/Backups'); })->name('super_admin.backups');
            Route::get('/audit-logs', function () { return Inertia::render('Admin/AuditLogs'); })->name('super_admin.audit_logs');
        });
    });

    // Admin (Radio Owner) Routes
    Route::middleware(['role_or_permission:Super Admin|Admin|manage_stations'])->prefix('station')->name('station.')->group(function () {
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
            return \Inertia\Inertia::render('Station/Media', ['station' => $station]); 
        })->name('media');
        Route::get('/{station}/playlists', function (\App\Models\Station $station) { 
            return \Inertia\Inertia::render('Station/Playlists', ['station' => $station]); 
        })->name('playlists');
        Route::get('/{station}/playlists/{playlist}', function (\App\Models\Station $station, \App\Models\Playlist $playlist) { 
            return \Inertia\Inertia::render('Station/PlaylistShow', [
                'station' => $station,
                'playlist_id' => $playlist->id 
            ]); 
        })->name('playlists.show');
        Route::get('/{station}/schedules', function (\App\Models\Station $station) { 
            return \Inertia\Inertia::render('Station/Schedules', ['station' => $station]); 
        })->name('schedules');
        Route::get('/{station}/webhooks', function (\App\Models\Station $station) { 
            return \Inertia\Inertia::render('Station/Webhooks', ['station' => $station]); 
        })->name('webhooks');
        Route::get('/{station}/reports', function (\App\Models\Station $station) { 
            return \Inertia\Inertia::render('Station/Reports', ['station' => $station]); 
        })->name('reports');
        Route::get('/{station}/programs', function (\App\Models\Station $station) { 
            return \Inertia\Inertia::render('Station/Programs', ['station' => $station]); 
        })->name('programs');
        
        // DJ Accounts page
        Route::get('/{station}/djs', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/DjAccounts', ['station' => $station->load('mountPoints')]);
        })->name('djs');

        // Phase 7 Pages
        Route::get('/{station}/dj-schedule', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/DjSchedule', ['station' => $station]);
        })->name('dj-schedule');
        Route::get('/{station}/web-dj', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/WebDj', ['station' => $station]);
        })->name('web-dj');
        Route::get('/{station}/recordings', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/LiveRecordings', ['station' => $station]);
        })->name('recordings');

        // Podcasts page
        Route::get('/{station}/podcasts', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/Podcasts', ['station' => $station]);
        })->name('podcasts');

        // Stereo Tool page
        Route::get('/{station}/stereo-tool', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/StereoTool', ['station' => $station]);
        })->name('stereo-tool');

        // Geo Analytics page
        Route::get('/{station}/geo-analytics', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/GeoAnalytics', ['station' => $station]);
        })->name('geo-analytics');

        // Ad Breaks page
        Route::get('/{station}/ad-breaks', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/AdBreaks', ['station' => $station]);
        })->name('ad-breaks');

        // Listener Requests
        Route::get('/{station}/requests', [\App\Http\Controllers\RequestController::class, 'index'])->name('requests');
        Route::post('/{station}/requests/{songRequest}/approve', [\App\Http\Controllers\RequestController::class, 'approve'])->name('requests.approve');
        Route::post('/{station}/requests/{songRequest}/reject', [\App\Http\Controllers\RequestController::class, 'reject'])->name('requests.reject');

        // On-Demand Media
        Route::get('/{station}/on-demand', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/OnDemand', ['station' => $station]);
        })->name('on-demand');

        // Play Queue
        Route::get('/{station}/queue', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/Queue', ['station' => $station]);
        })->name('queue');

        // Integrations
        Route::get('/{station}/integrations', function (\App\Models\Station $station) {
            $station->load('externalApis');
            return \Inertia\Inertia::render('Station/Integrations', ['station' => $station]);
        })->name('integrations');

        // Public Schedule
        Route::get('/{station}/public-schedule', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/PublicSchedule', ['station' => $station]);
        })->name('public-schedule');

        // Liquidsoap Configuration
        Route::get('/{station}/liquidsoap-config', function (\App\Models\Station $station) {
            return \Inertia\Inertia::render('Station/LiquidsoapConfig', ['station' => $station]);
        })->name('liquidsoap-config');
    });

    // API Routes for Dashboard
    Route::prefix('api')->name('api.')->group(function () {
        Route::middleware(['role_or_permission:Super Admin|Admin|manage_stations'])->prefix('stations/{station}')->name('stations.')->group(function () {
            Route::get('/media', [App\Http\Controllers\Api\MediaController::class, 'index'])->name('media.index');
            Route::post('/media', [App\Http\Controllers\Api\MediaController::class, 'store'])->name('media.store');
            Route::delete('/media/{media}', [App\Http\Controllers\Api\MediaController::class, 'destroy'])->name('media.destroy');

            // Station Orchestration
            Route::post('/start', [App\Http\Controllers\Api\StationOrchestrationController::class, 'start'])->name('orchestration.start');
            Route::post('/stop', [App\Http\Controllers\Api\StationOrchestrationController::class, 'stop'])->name('orchestration.stop');
            Route::post('/restart', [App\Http\Controllers\Api\StationOrchestrationController::class, 'restart'])->name('orchestration.restart');
            Route::get('/streaming-status', [App\Http\Controllers\Api\StationOrchestrationController::class, 'streamingStatus'])->name('orchestration.status');
            Route::post('/reload-config', [App\Http\Controllers\Api\StationOrchestrationController::class, 'reloadConfig'])->name('orchestration.reload');

            // DJ Accounts
            Route::get('/dj-accounts', [\App\Http\Controllers\Station\DjAccountController::class, 'index'])->name('dj_accounts.index');
            Route::post('/dj-accounts', [\App\Http\Controllers\Station\DjAccountController::class, 'store'])->name('dj_accounts.store');
            Route::put('/dj-accounts/{djAccount}', [\App\Http\Controllers\Station\DjAccountController::class, 'update'])->name('dj_accounts.update');
            Route::post('/dj-accounts/{djAccount}/reset-password', [\App\Http\Controllers\Station\DjAccountController::class, 'resetPassword'])->name('dj_accounts.reset_password');
            Route::delete('/dj-accounts/{djAccount}', [\App\Http\Controllers\Station\DjAccountController::class, 'destroy'])->name('dj_accounts.destroy');

            // DJ Schedule
            Route::get('/dj-schedule', [\App\Http\Controllers\Station\DjScheduleController::class, 'index'])->name('dj_schedule.index');
            Route::post('/dj-schedule', [\App\Http\Controllers\Station\DjScheduleController::class, 'store'])->name('dj_schedule.store');
            Route::put('/dj-schedule/{djScheduleSlot}', [\App\Http\Controllers\Station\DjScheduleController::class, 'update'])->name('dj_schedule.update');
            Route::delete('/dj-schedule/{djScheduleSlot}', [\App\Http\Controllers\Station\DjScheduleController::class, 'destroy'])->name('dj_schedule.destroy');

            // Live Recordings
            Route::get('/recordings', [\App\Http\Controllers\Station\LiveRecordingController::class, 'index'])->name('recordings.index');
            Route::get('/recordings/{liveRecording}/download', [\App\Http\Controllers\Station\LiveRecordingController::class, 'download'])->name('recordings.download');
            Route::delete('/recordings/{liveRecording}', [\App\Http\Controllers\Station\LiveRecordingController::class, 'destroy'])->name('recordings.destroy');
            Route::put('/recordings/settings', [\App\Http\Controllers\Station\LiveRecordingController::class, 'updateSettings'])->name('recordings.settings');

            // Podcasts
            Route::get('/podcasts', [\App\Http\Controllers\Station\PodcastController::class, 'index'])->name('podcasts.index');
            Route::post('/podcasts', [\App\Http\Controllers\Station\PodcastController::class, 'store'])->name('podcasts.store');
            Route::put('/podcasts/{podcast}', [\App\Http\Controllers\Station\PodcastController::class, 'update'])->name('podcasts.update');
            Route::delete('/podcasts/{podcast}', [\App\Http\Controllers\Station\PodcastController::class, 'destroy'])->name('podcasts.destroy');
            Route::get('/podcasts/{podcast}/episodes', [\App\Http\Controllers\Station\PodcastController::class, 'episodes'])->name('podcasts.episodes');
            Route::post('/podcasts/{podcast}/episodes', [\App\Http\Controllers\Station\PodcastController::class, 'storeEpisode'])->name('podcasts.episodes.store');
            Route::put('/podcasts/{podcast}/episodes/{episode}', [\App\Http\Controllers\Station\PodcastController::class, 'updateEpisode'])->name('podcasts.episodes.update');
            Route::delete('/podcasts/{podcast}/episodes/{episode}', [\App\Http\Controllers\Station\PodcastController::class, 'destroyEpisode'])->name('podcasts.episodes.destroy');

            // SoundExchange Export
            Route::get('/soundexchange', [\App\Http\Controllers\Station\SoundExchangeController::class, 'export'])->name('soundexchange.export');

            // Stereo Tool
            Route::get('/stereo-tool', [\App\Http\Controllers\Station\StereoToolController::class, 'index'])->name('stereo_tool.index');
            Route::post('/stereo-tool/binary', [\App\Http\Controllers\Station\StereoToolController::class, 'uploadBinary'])->name('stereo_tool.binary');
            Route::post('/stereo-tool/{stereoToolProfile}/profile', [\App\Http\Controllers\Station\StereoToolController::class, 'uploadProfile'])->name('stereo_tool.profile');
            Route::post('/stereo-tool/{stereoToolProfile}/activate', [\App\Http\Controllers\Station\StereoToolController::class, 'activate'])->name('stereo_tool.activate');
            Route::post('/stereo-tool/{stereoToolProfile}/deactivate', [\App\Http\Controllers\Station\StereoToolController::class, 'deactivate'])->name('stereo_tool.deactivate');
            Route::delete('/stereo-tool/{stereoToolProfile}', [\App\Http\Controllers\Station\StereoToolController::class, 'destroy'])->name('stereo_tool.destroy');

            // Geo Analytics
            Route::get('/geo-analytics', [\App\Http\Controllers\Station\GeoAnalyticsController::class, 'distribution'])->name('geo_analytics.distribution');

            // Integrations
            Route::post('/integrations', [\App\Http\Controllers\Station\IntegrationController::class, 'update'])->name('integrations.update');

            // Ad Breaks
            Route::get('/ad-breaks', [\App\Http\Controllers\Station\AdBreakController::class, 'index'])->name('ad_breaks.index');
            Route::post('/ad-breaks', [\App\Http\Controllers\Station\AdBreakController::class, 'store'])->name('ad_breaks.store');
            Route::put('/ad-breaks/{adBreak}', [\App\Http\Controllers\Station\AdBreakController::class, 'update'])->name('ad_breaks.update');
            Route::delete('/ad-breaks/{adBreak}', [\App\Http\Controllers\Station\AdBreakController::class, 'destroy'])->name('ad_breaks.destroy');

            // Station Clone
            Route::post('/clone', [\App\Http\Controllers\Station\CloneController::class, 'clone'])->name('clone');

            // Playlist Import/Export
            Route::get('/playlists/{playlist}/export', [\App\Http\Controllers\Station\PlaylistImportExportController::class, 'export'])->name('playlists.export');
            Route::post('/playlists/{playlist}/import', [\App\Http\Controllers\Station\PlaylistImportExportController::class, 'import'])->name('playlists.import');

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
            Route::get('/reports/analytics', [\App\Http\Controllers\Station\ReportController::class, 'analytics'])->name('reports.analytics');

            // Programs
            Route::get('/programs', [\App\Http\Controllers\Station\ProgramController::class, 'index'])->name('programs.index');
            Route::post('/programs', [\App\Http\Controllers\Station\ProgramController::class, 'store'])->name('programs.store');
            Route::put('/programs/{program}', [\App\Http\Controllers\Station\ProgramController::class, 'update'])->name('programs.update');
            Route::delete('/programs/{program}', [\App\Http\Controllers\Station\ProgramController::class, 'destroy'])->name('programs.destroy');

            // On-Demand Media
            Route::get('/on-demand', [\App\Http\Controllers\Station\OnDemandController::class, 'index'])->name('on_demand.index');
            Route::get('/on-demand/{media}/download', [\App\Http\Controllers\Station\OnDemandController::class, 'download'])->name('on_demand.download');

            // Station Queue
            Route::get('/queue', function (\App\Models\Station $station) {
                return response()->json(\App\Models\StationQueue::where('station_id', $station->id)->with(['media:id,title,artist,duration', 'playlist:id,name'])->orderByDesc('cued_at')->limit(50)->paginate(50));
            })->name('queue.index');

            // Liquidsoap Config
            Route::get('/liquidsoap-config', [\App\Http\Controllers\Station\LiquidsoapConfigController::class, 'show'])->name('liquidsoap_config.show');
            Route::get('/liquidsoap-config/export', [\App\Http\Controllers\Station\LiquidsoapConfigController::class, 'export'])->name('liquidsoap_config.export');

            // Bulk Media
            Route::get('/bulk-media/export', [\App\Http\Controllers\Station\BulkMediaController::class, 'export'])->name('bulk_media.export');
            Route::post('/bulk-media/import', [\App\Http\Controllers\Station\BulkMediaController::class, 'import'])->name('bulk_media.import');
        });

        // Admin Log Viewer API (Super Admin only)
        Route::middleware(['role:Super Admin'])->prefix('admin')->name('admin.')->group(function () {
            Route::get('/logs', [\App\Http\Controllers\Admin\LogViewerController::class, 'index'])->name('logs.index');
            Route::get('/logs/show', [\App\Http\Controllers\Admin\LogViewerController::class, 'show'])->name('logs.show');
            Route::get('/geo-analytics', [\App\Http\Controllers\Admin\GeoAnalyticsController::class, 'index'])->name('geo_analytics.index');

            // API Key Management
            Route::get('/api-keys', [\App\Http\Controllers\Admin\ApiKeyController::class, 'index'])->name('api_keys.index');
            Route::post('/api-keys', [\App\Http\Controllers\Admin\ApiKeyController::class, 'store'])->name('api_keys.store');
            Route::post('/api-keys/{apiKey}/revoke', [\App\Http\Controllers\Admin\ApiKeyController::class, 'revoke'])->name('api_keys.revoke');
            Route::delete('/api-keys/{apiKey}', [\App\Http\Controllers\Admin\ApiKeyController::class, 'destroy'])->name('api_keys.destroy');

            // Branding
            Route::get('/branding', [\App\Http\Controllers\Admin\BrandingController::class, 'index'])->name('branding.index');
            Route::put('/branding', [\App\Http\Controllers\Admin\BrandingController::class, 'update'])->name('branding.update');
            Route::post('/branding/logo', [\App\Http\Controllers\Admin\BrandingController::class, 'uploadLogo'])->name('branding.logo');
            Route::post('/branding/favicon', [\App\Http\Controllers\Admin\BrandingController::class, 'uploadFavicon'])->name('branding.favicon');

            // Storage Locations
            Route::get('/storage-locations', [\App\Http\Controllers\Admin\StorageLocationController::class, 'index'])->name('storage_locations.index');
            Route::post('/storage-locations', [\App\Http\Controllers\Admin\StorageLocationController::class, 'store'])->name('storage_locations.store');
            Route::put('/storage-locations/{storageLocation}', [\App\Http\Controllers\Admin\StorageLocationController::class, 'update'])->name('storage_locations.update');
            Route::delete('/storage-locations/{storageLocation}', [\App\Http\Controllers\Admin\StorageLocationController::class, 'destroy'])->name('storage_locations.destroy');

            // Remote Relays
            Route::get('/relays', [\App\Http\Controllers\Admin\RelayController::class, 'index'])->name('relays.index');
            Route::post('/relays', [\App\Http\Controllers\Admin\RelayController::class, 'store'])->name('relays.store');
            Route::put('/relays/{remoteRelay}', [\App\Http\Controllers\Admin\RelayController::class, 'update'])->name('relays.update');
            Route::delete('/relays/{remoteRelay}', [\App\Http\Controllers\Admin\RelayController::class, 'destroy'])->name('relays.destroy');

            // Backups
            Route::get('/backups', [\App\Http\Controllers\Admin\BackupController::class, 'index'])->name('backups.index');
            Route::post('/backups', [\App\Http\Controllers\Admin\BackupController::class, 'create'])->name('backups.create');
            Route::get('/backups/download', [\App\Http\Controllers\Admin\BackupController::class, 'download'])->name('backups.download');
            Route::delete('/backups', [\App\Http\Controllers\Admin\BackupController::class, 'destroy'])->name('backups.destroy');

            // Audit Logs
            Route::get('/audit-logs', [\App\Http\Controllers\Admin\AuditLogController::class, 'index'])->name('audit_logs.index');

            // Masquerade
            Route::post('/masquerade/{user}', [\App\Http\Controllers\Admin\MasqueradeController::class, 'start'])->name('masquerade.start');
            Route::post('/masquerade/stop', [\App\Http\Controllers\Admin\MasqueradeController::class, 'stop'])->name('masquerade.stop');
        });

        // Two-Factor Authentication API (all authenticated users)
        Route::prefix('two-factor')->name('two_factor.')->group(function () {
            Route::get('/status', [\App\Http\Controllers\TwoFactorController::class, 'status'])->name('status');
            Route::post('/setup', [\App\Http\Controllers\TwoFactorController::class, 'setup'])->name('setup');
            Route::post('/enable', [\App\Http\Controllers\TwoFactorController::class, 'enable'])->name('enable');
            Route::post('/disable', [\App\Http\Controllers\TwoFactorController::class, 'disable'])->name('disable');
            Route::post('/verify', [\App\Http\Controllers\TwoFactorController::class, 'verify'])->name('verify');
        });
        // WebAuthn / Passkeys
        Route::prefix('webauthn')->name('webauthn.')->group(function () {
            Route::get('/register-options', [\App\Http\Controllers\WebAuthnController::class, 'registerOptions'])->name('register_options');
            Route::post('/register', [\App\Http\Controllers\WebAuthnController::class, 'register'])->name('register');
            Route::get('/credentials', [\App\Http\Controllers\WebAuthnController::class, 'list'])->name('list');
            Route::delete('/credentials/{credential}', [\App\Http\Controllers\WebAuthnController::class, 'destroy'])->name('destroy');
        });
    });
});

// Internal API for Liquidsoap core
Route::prefix('api/internal')->group(function () {
    Route::get('/{station}/next-song', [\App\Http\Controllers\Api\Internal\LiquidsoapController::class, 'nextSong']);
});

// WebAuthn login (no auth required)
Route::post('/api/webauthn/login-options', [\App\Http\Controllers\WebAuthnController::class, 'loginOptions'])->name('webauthn.login_options');
Route::post('/api/webauthn/login', [\App\Http\Controllers\WebAuthnController::class, 'login'])->name('webauthn.login');

// Prometheus Metrics
Route::get('/api/metrics', [\App\Http\Controllers\Api\MetricsController::class, 'index'])->name('api.metrics');

// Listener Public Endpoints
Route::get('/listen/{stationId}', [\App\Http\Controllers\PublicStationController::class, 'show'])->name('public.station.show');
Route::get('/listen/{stationId}/embed', [\App\Http\Controllers\PublicStationController::class, 'embed'])->name('public.station.embed');
Route::get('/api/public/stations/{station}/now-playing', [\App\Http\Controllers\Api\Public\NowPlayingController::class, 'show'])->name('api.public.now-playing');
Route::post('/api/public/stations/{station}/heartbeat', [\App\Http\Controllers\Api\Public\ListenerAnalyticsController::class, 'heartbeat'])->name('api.public.heartbeat');

// Public Podcast Pages
Route::get('/podcasts/{podcast}', function (\App\Models\Podcast $podcast) {
    if (!$podcast->is_published) abort(404);
    $episodes = $podcast->episodes()->where('is_published', true)->orderByDesc('published_at')->get();
    return Inertia::render('Public/Podcast', ['podcast' => $podcast, 'episodes' => $episodes]);
})->name('public.podcast.show');
Route::get('/api/public/podcasts/{podcast}/feed.xml', [\App\Http\Controllers\Api\Public\PodcastRssController::class, 'feed'])->name('api.public.podcast.rss');

// Public Schedule API
Route::get('/api/public/stations/{station}/schedule', [\App\Http\Controllers\PublicScheduleController::class, 'show'])->name('api.public.schedule');

// Requests
Route::get('/api/public/stations/{station}/requests/search', [\App\Http\Controllers\Api\Public\RequestController::class, 'search'])->name('api.public.requests.search');
Route::post('/api/public/stations/{station}/requests', [\App\Http\Controllers\Api\Public\RequestController::class, 'store'])->name('api.public.requests.store');

// PWA Manifest
Route::get('/manifest.json', [\App\Http\Controllers\PwaController::class, 'manifest'])->name('pwa.manifest');

// API V1 (Public — requires API key)
Route::prefix('api/v1')->middleware('validate.api_key')->name('api.v1.')->group(function () {
    Route::get('/stations', [\App\Http\Controllers\Api\V1\PublicApiController::class, 'index'])->name('stations.index');
    Route::get('/stations/{station}', [\App\Http\Controllers\Api\V1\PublicApiController::class, 'show'])->name('stations.show');
    Route::get('/stations/{station}/now-playing', [\App\Http\Controllers\Api\V1\PublicApiController::class, 'nowPlaying'])->name('stations.now-playing');
});

// Email open tracking pixel
Route::get('/email/track/{token}', [\App\Http\Controllers\EmailTrackingController::class, 'track'])->name('email.track');

require __DIR__.'/settings.php';
