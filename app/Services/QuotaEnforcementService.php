<?php

namespace App\Services;

use App\Models\User;
use App\Models\AdminQuota;
use Illuminate\Support\Facades\Storage;

class QuotaEnforcementService
{
    /**
     * Set up a new Admin quota and isolated storage directory.
     */
    public function setupNewAdmin(User $admin, array $quotaLimits = []): AdminQuota
    {
        $storageDriver = $quotaLimits['storage_driver'] ?? 'local';
        $timestamp = now()->timestamp;
        $folderName = "admins/{$admin->id}-{$timestamp}";

        // Auto-create storage directory
        Storage::disk($storageDriver)->makeDirectory($folderName);

        $quota = AdminQuota::create([
            'user_id' => $admin->id,
            'max_stations' => $quotaLimits['max_stations'] ?? 1,
            'max_team_members' => $quotaLimits['max_team_members'] ?? 0,
            'max_storage_gb' => $quotaLimits['max_storage_gb'] ?? 5,
            'max_playlists' => $quotaLimits['max_playlists'] ?? 10,
            'max_bandwidth_gb' => $quotaLimits['max_bandwidth_gb'] ?? null,
            'max_listeners' => $quotaLimits['max_listeners'] ?? null,
            'storage_driver' => $storageDriver,
            'storage_root_path' => $folderName,
            'expires_at' => $quotaLimits['expires_at'] ?? null,
        ]);

        return $quota;
    }

    /**
     * Check if an admin can create a new station.
     */
    public function canCreateStation(User $admin): bool
    {
        $quota = $admin->adminQuota;
        if (!$quota) return false;

        $currentStations = $admin->stations()->count();
        return $currentStations < $quota->max_stations;
    }

    /**
     * Check if an admin can add a new team member.
     */
    public function canAddTeamMember(User $admin): bool
    {
        $quota = $admin->adminQuota;
        if (!$quota) return false;

        $currentMembers = User::where('admin_id', $admin->id)->count();
        return $currentMembers < $quota->max_team_members;
    }
}
