<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stations', function (Blueprint $table) {
            $table->boolean('crossfade_enabled')->default(false)->after('is_active');
            $table->float('crossfade_duration')->default(3.0)->after('crossfade_enabled');
            $table->boolean('normalization_enabled')->default(false)->after('crossfade_duration');
            $table->boolean('silence_detection_enabled')->default(false)->after('normalization_enabled');
            $table->integer('silence_threshold_db')->default(-40)->after('silence_detection_enabled');
            $table->integer('silence_duration_seconds')->default(5)->after('silence_threshold_db');
            $table->integer('liquidsoap_pid')->nullable()->after('silence_duration_seconds');
        });
    }

    public function down(): void
    {
        Schema::table('stations', function (Blueprint $table) {
            $table->dropColumn([
                'crossfade_enabled',
                'crossfade_duration',
                'normalization_enabled',
                'silence_detection_enabled',
                'silence_threshold_db',
                'silence_duration_seconds',
                'liquidsoap_pid',
            ]);
        });
    }
};
