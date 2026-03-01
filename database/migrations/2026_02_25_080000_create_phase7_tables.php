<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // DJ Schedule Slots
        Schema::create('dj_schedule_slots', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('dj_account_id')->constrained()->cascadeOnDelete();
            $table->tinyInteger('day_of_week'); // 0=Sun, 6=Sat
            $table->time('start_time');
            $table->time('end_time');
            $table->string('title')->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('auto_enable_source')->default(true);
            $table->timestamps();

            $table->index(['station_id', 'day_of_week']);
        });

        // Live Recordings
        Schema::create('live_recordings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('dj_account_id')->nullable()->constrained()->nullOnDelete();
            $table->string('filename');
            $table->string('path');
            $table->string('format')->default('mp3'); // mp3, ogg, flac
            $table->unsignedBigInteger('file_size')->default(0);
            $table->unsignedInteger('duration_seconds')->default(0);
            $table->timestamp('started_at');
            $table->timestamp('ended_at')->nullable();
            $table->enum('status', ['recording', 'completed', 'failed'])->default('recording');
            $table->timestamps();
        });

        // Add recording settings to stations
        Schema::table('stations', function (Blueprint $table) {
            $table->boolean('auto_record_live')->default(false)->after('is_active');
            $table->string('recording_format')->default('mp3')->after('auto_record_live');
        });
    }

    public function down(): void
    {
        Schema::table('stations', function (Blueprint $table) {
            $table->dropColumn(['auto_record_live', 'recording_format']);
        });
        Schema::dropIfExists('live_recordings');
        Schema::dropIfExists('dj_schedule_slots');
    }
};
