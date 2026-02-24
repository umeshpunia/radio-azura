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
        Schema::create('media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained()->cascadeOnDelete();
            $table->string('path'); // Path relative to admin's storage root

            // Metadata
            $table->string('title')->nullable();
            $table->string('artist')->nullable();
            $table->string('album')->nullable();
            $table->string('genre')->nullable();

            // File Info
            $table->decimal('duration', 8, 2)->default(0); // in seconds
            $table->unsignedBigInteger('filesize')->default(0); // in bytes
            $table->string('art_path')->nullable(); // Cached album art path

            $table->json('custom_metadata')->nullable();

            $table->timestamps();

            $table->unique(['user_id', 'path']); // Ensure path uniqueness per admin
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
