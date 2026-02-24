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
        Schema::create('station_playback_rules', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->integer('track_separation_mins')->default(120);
            $table->integer('artist_separation_mins')->default(120);
            $table->integer('album_separation_mins')->default(60);
            $table->integer('title_separation_mins')->default(120);
            $table->boolean('strict_mode')->default(false); // If true, drop the track if it violates rules (can lead to empty playlist)
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('station_playback_rules');
    }
};
