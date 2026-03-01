<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // HLS columns on stations
        Schema::table('stations', function (Blueprint $table) {
            $table->boolean('hls_enabled')->default(false)->after('recording_format');
            $table->json('hls_qualities')->nullable()->after('hls_enabled');
            $table->unsignedSmallInteger('hls_segment_duration')->default(6)->after('hls_qualities');
        });

        // Podcasts
        Schema::create('podcasts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('author')->nullable();
            $table->string('cover_art_path')->nullable();
            $table->string('language')->default('en');
            $table->string('category')->nullable();
            $table->boolean('explicit')->default(false);
            $table->string('website_url')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });

        // Podcast Episodes
        Schema::create('podcast_episodes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('podcast_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('audio_path');
            $table->unsignedInteger('duration_seconds')->default(0);
            $table->unsignedBigInteger('file_size')->default(0);
            $table->unsignedSmallInteger('season')->nullable();
            $table->unsignedSmallInteger('episode_number')->nullable();
            $table->string('cover_art_path')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->string('guid')->unique();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('podcast_episodes');
        Schema::dropIfExists('podcasts');
        Schema::table('stations', function (Blueprint $table) {
            $table->dropColumn(['hls_enabled', 'hls_qualities', 'hls_segment_duration']);
        });
    }
};
