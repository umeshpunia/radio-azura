<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dj_accounts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->string('username');
            $table->string('password');
            $table->string('display_name');
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('max_duration_minutes')->nullable();
            $table->string('allowed_ip')->nullable();
            $table->timestamp('last_connected_at')->nullable();
            $table->timestamps();

            $table->unique(['station_id', 'username']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dj_accounts');
    }
};
