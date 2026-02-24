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
        Schema::create('admin_quotas', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained()->cascadeOnDelete();
            $table->integer('max_stations')->default(1);
            $table->integer('max_team_members')->default(0);
            $table->integer('max_storage_gb')->default(5);
            $table->integer('max_playlists')->default(10);
            $table->integer('max_bandwidth_gb')->nullable();
            $table->integer('max_listeners')->nullable();
            $table->string('storage_driver')->default('local');
            $table->string('storage_root_path')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admin_quotas');
    }
};
