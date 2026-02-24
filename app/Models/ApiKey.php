<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class ApiKey extends Model
{
    use HasUuids;

    protected $fillable = [
        'name',
        'key',
        'created_by',
        'is_active',
        'expires_at',
        'last_used_at',
        'usage_count',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'expires_at' => 'datetime',
        'last_used_at' => 'datetime',
        'usage_count' => 'integer',
    ];

    /**
     * Hide the full key in serialization; only show prefix.
     */
    protected $hidden = ['key'];

    protected $appends = ['key_preview'];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function getKeyPreviewAttribute(): string
    {
        return substr($this->key, 0, 8) . '••••••••';
    }

    /**
     * Generate a new API key string.
     */
    public static function generateKey(): string
    {
        return 'ra_' . Str::random(48);
    }

    /**
     * Check if this key is valid (active + not expired).
     */
    public function isValid(): bool
    {
        if (!$this->is_active) return false;
        if ($this->expires_at && $this->expires_at->isPast()) return false;
        return true;
    }

    /**
     * Record usage of this key.
     */
    public function recordUsage(): void
    {
        $this->increment('usage_count');
        $this->update(['last_used_at' => now()]);
    }
}
