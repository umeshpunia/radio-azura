<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\Pivot;

class PlaylistMedia extends Pivot
{
    use HasUuids;

    protected $table = 'playlist_media';

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'playlist_id',
        'media_id',
        'weight',
        'sort_order',
    ];

    protected $casts = [
        'weight' => 'integer',
        'sort_order' => 'integer',
    ];
}
