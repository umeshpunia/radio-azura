<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('station_playback_rules', function (Blueprint $table) {
            $table->string('rule_name')->nullable()->after('station_id');
            $table->json('settings')->nullable()->after('rule_name');
            $table->boolean('is_active')->default(true)->after('settings');
        });
    }

    public function down(): void
    {
        Schema::table('station_playback_rules', function (Blueprint $table) {
            $table->dropColumn(['rule_name', 'settings', 'is_active']);
        });
    }
};
