<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cdn_edge_nodes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('url', 500);
            $table->string('region', 50)->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_primary')->default(false);
            $table->unsignedInteger('max_listeners')->nullable();
            $table->unsignedInteger('current_listeners')->default(0);
            $table->timestamp('last_health_check_at')->nullable();
            $table->string('health_status', 20)->default('unknown');
            $table->timestamps();

            $table->index(['station_id', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cdn_edge_nodes');
    }
};
