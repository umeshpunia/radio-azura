<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class StorageLocation extends Model
{
    use HasUuids;

    protected $fillable = ['name', 'adapter', 's3_bucket', 's3_region', 's3_key', 's3_secret', 's3_endpoint', 'local_path', 'is_default'];

    protected $casts = ['is_default' => 'boolean'];
    protected $hidden = ['s3_secret'];
}
