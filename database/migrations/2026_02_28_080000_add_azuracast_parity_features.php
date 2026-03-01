<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Station Queue persistence
        Schema::create('station_queues', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('media_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignUuid('playlist_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('cued_at')->nullable();
            $table->timestamp('played_at')->nullable();
            $table->boolean('is_played')->default(false);
            $table->timestamps();
            $table->index(['station_id', 'is_played']);
        });

        // Enable on-demand downloads per station
        Schema::table('stations', function (Blueprint $table) {
            $table->boolean('enable_on_demand')->default(false)->after('is_active');
        });

        // Audit Log enhancements — ensure the table exists with needed columns
        if (!Schema::hasColumn('audit_logs', 'changes')) {
            Schema::table('audit_logs', function (Blueprint $table) {
                $table->json('changes')->nullable()->after('action');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('station_queues');
        Schema::table('stations', function (Blueprint $table) {
            $table->dropColumn('enable_on_demand');
        });
        if (Schema::hasColumn('audit_logs', 'changes')) {
            Schema::table('audit_logs', function (Blueprint $table) {
                $table->dropColumn('changes');
            });
        }
    }
};
