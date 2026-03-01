<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // WebAuthn credentials table
        Schema::create('webauthn_credentials', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained()->cascadeOnDelete();
            $table->string('credential_id')->unique();
            $table->text('public_key');
            $table->string('name')->default('My Passkey');
            $table->timestamp('last_used_at')->nullable();
            $table->timestamps();
            $table->index('user_id');
        });

        // Station email notification settings
        if (!Schema::hasColumn('stations', 'notify_on_song_change')) {
            Schema::table('stations', function (Blueprint $table) {
                $table->boolean('notify_on_song_change')->default(false)->after('enable_on_demand');
                $table->json('notification_emails')->nullable()->after('notify_on_song_change');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('webauthn_credentials');
        if (Schema::hasColumn('stations', 'notify_on_song_change')) {
            Schema::table('stations', function (Blueprint $table) {
                $table->dropColumn(['notify_on_song_change', 'notification_emails']);
            });
        }
    }
};
