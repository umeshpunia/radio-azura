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
        Schema::create('song_requests', function (Blueprint $table) {
            $table->uuid('id')->primary();
            
            $table->foreignUuid('station_id')->constrained('stations')->cascadeOnDelete();
            $table->foreignUuid('media_id')->constrained('media')->cascadeOnDelete();
            
            // Listener identifier to prevent spam
            $table->string('listener_ip')->index();
            
            // Tracking state
            $table->enum('status', ['pending', 'played', 'rejected'])->default('pending');
            $table->timestamp('played_at')->nullable();

            $table->timestamps();
            
            // Helpful indices for looking up daily request limits
            $table->index(['listener_ip', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('song_requests');
    }
};
