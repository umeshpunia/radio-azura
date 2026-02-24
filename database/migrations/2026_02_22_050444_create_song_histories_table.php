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
        Schema::create('song_histories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('artist')->nullable();
            $table->string('title')->nullable();
            $table->timestamp('played_at');
            $table->timestamps();

            // Index for faster queries in rules engine
            $table->index(['station_id', 'played_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('song_histories');
    }
};
