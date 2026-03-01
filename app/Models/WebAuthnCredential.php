<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class WebAuthnCredential extends Model
{
    use HasUuids;

    protected $fillable = [
        'user_id', 'credential_id', 'public_key', 'name', 'last_used_at',
    ];

    protected $casts = [
        'last_used_at' => 'datetime',
    ];

    protected $hidden = ['public_key'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
