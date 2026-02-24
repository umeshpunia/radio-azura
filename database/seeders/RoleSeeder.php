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
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create Roles
        $superAdmin = \App\Models\Role::firstOrCreate(['name' => 'Super Admin']);
        $admin = \App\Models\Role::firstOrCreate(['name' => 'Admin']);
        $teamMember = \App\Models\Role::firstOrCreate(['name' => 'Team Member']);
        $dj = \App\Models\Role::firstOrCreate(['name' => 'DJ']);

        // (Permissions can be seeded here later)
    }
}
