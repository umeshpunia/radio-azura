<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 10.1 Stereo Tool Profiles
        Schema::create('stereo_tool_profiles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('binary_path')->nullable();
            $table->string('profile_path')->nullable();
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });

        // 10.2 Shoutcast support on stations
        Schema::table('stations', function (Blueprint $table) {
            $table->enum('stream_server_type', ['icecast', 'shoutcast'])->default('icecast')->after('format');
        });

        // 10.3 GeoIP on listener_sessions
        Schema::table('listener_sessions', function (Blueprint $table) {
            $table->string('country', 2)->nullable()->after('user_agent');
            $table->string('city')->nullable()->after('country');
            $table->decimal('latitude', 10, 7)->nullable()->after('city');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
        });

        // 10.4 Custom metadata fields
        Schema::create('media_custom_fields', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('media_id')->constrained()->cascadeOnDelete();
            $table->string('key');
            $table->text('value')->nullable();
            $table->timestamps();

            $table->unique(['media_id', 'key']);
        });

        // 10.4 Advanced playlist rules
        Schema::table('playlists', function (Blueprint $table) {
            $table->json('play_rules')->nullable()->after('weight');
        });

        // 10.5 Ad Breaks
        Schema::create('ad_breaks', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->enum('type', ['pre_roll', 'mid_roll'])->default('mid_roll');
            $table->string('audio_path');
            $table->integer('duration_seconds')->default(0);
            $table->json('schedule')->nullable();
            $table->unsignedSmallInteger('priority')->default(5);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ad_breaks');
        Schema::table('playlists', function (Blueprint $table) { $table->dropColumn('play_rules'); });
        Schema::dropIfExists('media_custom_fields');
        Schema::table('listener_sessions', function (Blueprint $table) { $table->dropColumn(['country', 'city', 'latitude', 'longitude']); });
        Schema::table('stations', function (Blueprint $table) { $table->dropColumn('stream_server_type'); });
        Schema::dropIfExists('stereo_tool_profiles');
    }
};
