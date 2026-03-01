<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Branding Settings
        Schema::create('branding_settings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('key');
            $table->longText('value')->nullable();
            $table->enum('type', ['css', 'js', 'image', 'color', 'boolean', 'text'])->default('text');
            $table->foreignUuid('station_id')->nullable()->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['key', 'station_id']);
        });

        // Storage Locations
        Schema::create('storage_locations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->enum('adapter', ['local', 's3'])->default('local');
            $table->string('s3_bucket')->nullable();
            $table->string('s3_region')->nullable();
            $table->string('s3_key')->nullable();
            $table->text('s3_secret')->nullable();
            $table->string('s3_endpoint')->nullable();
            $table->string('local_path')->nullable();
            $table->boolean('is_default')->default(false);
            $table->timestamps();
        });

        // Remote Relays
        Schema::create('remote_relays', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('url');
            $table->unsignedSmallInteger('port')->default(8000);
            $table->string('mount')->default('/stream');
            $table->string('password')->nullable();
            $table->boolean('is_active')->default(true);
            $table->enum('type', ['icecast', 'shoutcast'])->default('icecast');
            $table->timestamp('last_connected_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('remote_relays');
        Schema::dropIfExists('storage_locations');
        Schema::dropIfExists('branding_settings');
    }
};
