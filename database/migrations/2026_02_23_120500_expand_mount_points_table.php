<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mount_points', function (Blueprint $table) {
            $table->string('format', 10)->default('mp3')->after('path');
            $table->unsignedSmallInteger('bitrate')->default(128)->after('format');
            $table->boolean('is_default')->default(false)->after('bitrate');
            $table->unsignedInteger('max_listeners')->nullable()->after('is_default');
            $table->string('source_password')->nullable()->after('max_listeners');
            $table->string('relay_url', 500)->nullable()->after('source_password');
            $table->boolean('is_relay')->default(false)->after('relay_url');
            $table->boolean('is_active')->default(true)->after('is_relay');
        });
    }

    public function down(): void
    {
        Schema::table('mount_points', function (Blueprint $table) {
            $table->dropColumn([
                'format', 'bitrate', 'is_default', 'max_listeners',
                'source_password', 'relay_url', 'is_relay', 'is_active',
            ]);
        });
    }
};
