<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Program extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'station_id',
        'title',
        'description',
        'start_time',
        'end_time',
        'days_of_week',
    ];

    protected $casts = [
        'days_of_week' => 'array',
    ];

    public function station()
    {
        return $this->belongsTo(Station::class);
    }
}
