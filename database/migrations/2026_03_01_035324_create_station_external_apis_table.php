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
        // Drop any orphaned tables from partial migration failures
        Schema::dropIfExists('station_external_integrations');
        Schema::dropIfExists('station_external_apis');

        // Change table name to avoid InnoDB dictionary corruption collision
        Schema::create('station_external_integrations', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('station_id')->constrained()->cascadeOnDelete();
            $table->string('type'); // e.g., 'tunein'
            $table->json('credentials')->nullable(); // e.g., { "station_id": "", "partner_id": "", "partner_key": "" }
            $table->boolean('is_enabled')->default(true);
            $table->timestamps();
            
            // A station should probably only have one API config of a given type.
            $table->unique(['station_id', 'type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('station_external_integrations');
    }
};
