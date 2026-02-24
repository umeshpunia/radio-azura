<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stations', function (Blueprint $table) {
            $table->string('stream_key')->nullable()->after('icecast_pid');
            $table->json('allowed_source_ips')->nullable()->after('stream_key');
            $table->json('geo_block_countries')->nullable()->after('allowed_source_ips');
            $table->timestamp('stream_key_rotated_at')->nullable()->after('geo_block_countries');
        });
    }

    public function down(): void
    {
        Schema::table('stations', function (Blueprint $table) {
            $table->dropColumn([
                'stream_key', 'allowed_source_ips',
                'geo_block_countries', 'stream_key_rotated_at',
            ]);
        });
    }
};
