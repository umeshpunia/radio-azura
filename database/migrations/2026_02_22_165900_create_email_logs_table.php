<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('email_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('to_email');
            $table->string('subject');
            $table->string('mailable_class');
            $table->enum('status', ['sent', 'failed', 'opened'])->default('sent');
            $table->timestamp('opened_at')->nullable();
            $table->string('tracking_token')->unique();
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->index('to_email');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('email_logs');
    }
};
