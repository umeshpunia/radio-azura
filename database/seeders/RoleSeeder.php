<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {

        // Create Roles
        $superAdmin = \App\Models\Role::firstOrCreate(['name' => 'Super Admin']);
        $admin = \App\Models\Role::firstOrCreate(['name' => 'Admin']);
        $teamMember = \App\Models\Role::firstOrCreate(['name' => 'Team Member']);
        $dj = \App\Models\Role::firstOrCreate(['name' => 'DJ']);

        // Create Permissions
        $permissions = [
            'manage_system',     // Super Admin only
            'manage_stations',   // Admin
            'manage_team',       // Admin
            'manage_media',      // Admin, Team Member
            'manage_playlists',  // Admin, Team Member
            'view_analytics',    // Admin, Team Member
            'broadcast_live',    // Admin, DJ
        ];

        foreach ($permissions as $permission) {
            \App\Models\Permission::firstOrCreate(['name' => $permission]);
        }

        // Assign Permissions to Roles
        $superAdmin->permissions()->sync(\App\Models\Permission::whereIn('name', $permissions)->pluck('id'));
        
        $admin->permissions()->sync(\App\Models\Permission::whereIn('name', [
            'manage_stations',
            'manage_team',
            'manage_media',
            'manage_playlists',
            'view_analytics',
            'broadcast_live',
        ])->pluck('id'));

        $teamMember->permissions()->sync(\App\Models\Permission::whereIn('name', [
            'manage_media',
            'manage_playlists',
            'view_analytics',
        ])->pluck('id'));

        $dj->permissions()->sync(\App\Models\Permission::whereIn('name', [
            'broadcast_live',
        ])->pluck('id'));
    }
}
