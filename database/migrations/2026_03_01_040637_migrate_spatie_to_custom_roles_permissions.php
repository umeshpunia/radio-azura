<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Add role_id to users
        if (!Schema::hasColumn('users', 'role_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->uuid('role_id')->nullable()->after('password');
                $table->foreign('role_id')->references('id')->on('roles')->onDelete('set null');
            });
        }

        // 2. Migrate existing user roles
        // Using Eloquent/DB directly to avoid complex raw string escaping issues
        $userRoles = \Illuminate\Support\Facades\DB::table('model_has_roles')
            ->where('model_type', 'App\Models\User')
            ->get();
            
        foreach($userRoles as $ur) {
            // Check if model_uuid exists, fallback to model_id if not
            $modelId = isset($ur->model_uuid) ? $ur->model_uuid : (isset($ur->model_id) ? $ur->model_id : null);
            if ($modelId) {
                \Illuminate\Support\Facades\DB::table('users')
                    ->where('id', $modelId)
                    ->update(['role_id' => $ur->role_id]);
            }
        }

        // 3. Create simplified permission_role table
        if (!Schema::hasTable('permission_role')) {
            Schema::create('permission_role', function (Blueprint $table) {
                $table->uuid('permission_id');
                $table->uuid('role_id');

                $table->foreign('permission_id')->references('id')->on('permissions')->onDelete('cascade');
                $table->foreign('role_id')->references('id')->on('roles')->onDelete('cascade');

                $table->primary(['permission_id', 'role_id']);
            });
        }

        // 4. Migrate existing role permissions
        if (Schema::hasTable('role_has_permissions')) {
            $rolePerms = \Illuminate\Support\Facades\DB::table('role_has_permissions')->get();
            foreach($rolePerms as $rp) {
                \Illuminate\Support\Facades\DB::table('permission_role')->updateOrInsert((array) $rp);
            }
        }

        // 5. Drop deprecated spatie tables
        Schema::dropIfExists('model_has_permissions');
        Schema::dropIfExists('model_has_roles');
        Schema::dropIfExists('role_has_permissions');

        // 6. Clean up roles and permissions tables (drop guard_name)
        if (Schema::hasColumn('roles', 'guard_name')) {
            Schema::table('roles', function (Blueprint $table) {
                $table->dropUnique(['name', 'guard_name']);
                $table->dropColumn('guard_name');
                $table->unique('name');
            });
        }

        if (Schema::hasColumn('permissions', 'guard_name')) {
            Schema::table('permissions', function (Blueprint $table) {
                $table->dropUnique(['name', 'guard_name']);
                $table->dropColumn('guard_name');
                $table->unique('name');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Add back guard_name
        Schema::table('roles', function (Blueprint $table) {
            $table->dropUnique(['name']);
            $table->string('guard_name')->default('web');
            $table->unique(['name', 'guard_name']);
        });

        Schema::table('permissions', function (Blueprint $table) {
            $table->dropUnique(['name']);
            $table->string('guard_name')->default('web');
            $table->unique(['name', 'guard_name']);
        });

        // Recreate Spatie tables (simplified for rollback)
        Schema::create('role_has_permissions', function (Blueprint $table) {
            $table->uuid('permission_id');
            $table->uuid('role_id');
            $table->primary(['permission_id', 'role_id']);
            $table->foreign('permission_id')->references('id')->on('permissions')->onDelete('cascade');
            $table->foreign('role_id')->references('id')->on('roles')->onDelete('cascade');
        });

        Schema::create('model_has_roles', function (Blueprint $table) {
            $table->uuid('role_id');
            $table->string('model_type');
            $table->uuid('model_id');
            $table->primary(['role_id', 'model_id', 'model_type']);
            $table->foreign('role_id')->references('id')->on('roles')->onDelete('cascade');
        });

        Schema::create('model_has_permissions', function (Blueprint $table) {
            $table->uuid('permission_id');
            $table->string('model_type');
            $table->uuid('model_id');
            $table->primary(['permission_id', 'model_id', 'model_type']);
            $table->foreign('permission_id')->references('id')->on('permissions')->onDelete('cascade');
        });

        // Migrate back
        \Illuminate\Support\Facades\DB::statement("
            INSERT INTO role_has_permissions (permission_id, role_id)
            SELECT permission_id, role_id FROM permission_role
        ");

        \Illuminate\Support\Facades\DB::statement("
            INSERT INTO model_has_roles (role_id, model_type, model_id)
            SELECT role_id, 'App\\\\Models\\\\User', id FROM users WHERE role_id IS NOT NULL
        ");

        Schema::dropIfExists('permission_role');

        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['role_id']);
            $table->dropColumn('role_id');
        });
    }
};
