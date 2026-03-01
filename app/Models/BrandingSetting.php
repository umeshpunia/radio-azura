<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BrandingSetting extends Model
{
    use HasUuids;

    protected $fillable = ['key', 'value', 'type', 'station_id'];

    public function station(): BelongsTo
    {
        return $this->belongsTo(Station::class);
    }

    /**
     * Get a branding setting value by key, optionally scoped to a station.
     */
    public static function getValue(string $key, ?string $stationId = null, string $default = ''): string
    {
        $setting = static::where('key', $key)
            ->where('station_id', $stationId)
            ->first();

        return $setting?->value ?? $default;
    }

    /**
     * Set a branding setting value.
     */
    public static function setValue(string $key, string $value, string $type = 'text', ?string $stationId = null): static
    {
        return static::updateOrCreate(
            ['key' => $key, 'station_id' => $stationId],
            ['value' => $value, 'type' => $type]
        );
    }
}
