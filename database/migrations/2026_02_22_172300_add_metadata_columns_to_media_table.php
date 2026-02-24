<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->string('year', 10)->nullable()->after('genre');
            $table->string('track_number', 20)->nullable()->after('year');
            $table->string('composer')->nullable()->after('track_number');

            // Technical metadata
            $table->unsignedInteger('bitrate')->nullable()->after('filesize');       // bps
            $table->unsignedInteger('sample_rate')->nullable()->after('bitrate');    // Hz
            $table->unsignedTinyInteger('channels')->nullable()->after('sample_rate');
            $table->string('channel_mode', 20)->nullable()->after('channels');       // stereo/mono/joint stereo
            $table->string('mime_type', 50)->nullable()->after('channel_mode');
            $table->string('format', 20)->nullable()->after('mime_type');             // mp3/flac/ogg etc
            $table->string('encoder')->nullable()->after('format');
            $table->string('bitrate_mode', 10)->nullable()->after('encoder');         // cbr/vbr
            $table->string('duration_formatted', 20)->nullable()->after('duration');  // 3:45
        });
    }

    public function down(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->dropColumn([
                'year', 'track_number', 'composer',
                'bitrate', 'sample_rate', 'channels', 'channel_mode',
                'mime_type', 'format', 'encoder', 'bitrate_mode',
                'duration_formatted',
            ]);
        });
    }
};
