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
        Schema::create('stations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('name');
            $table->string('description')->nullable();
            $table->string('timezone')->default('UTC');
            $table->string('language')->default('en');
            $table->string('logo_path')->nullable();
            $table->boolean('is_public')->default(true);
            $table->json('social_links')->nullable();
            
            // Branding config
            $table->json('theme_colors')->nullable(); // hex codes, primary, secondary
            $table->text('custom_css')->nullable();
            
            // Technical fields
            $table->integer('bitrate')->default(128); // kbps
            $table->string('format')->default('mp3');
            $table->string('source_password')->nullable();
            $table->integer('max_listeners')->nullable();
            $table->string('fallback_mount')->nullable();
            
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stations');
    }
};
