<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmailLog extends Model
{
    use HasUuids;

    protected $fillable = [
        'user_id',
        'to_email',
        'subject',
        'mailable_class',
        'status',
        'opened_at',
        'tracking_token',
        'error_message',
    ];

    protected $casts = [
        'opened_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
