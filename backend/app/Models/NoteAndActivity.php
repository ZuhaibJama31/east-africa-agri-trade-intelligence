<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NoteAndActivity extends Model
{
    protected $table = 'notes_and_activities';

    protected $fillable = [
        'deal_id',
        'activity_type',
        'description',
    ];

    public function deal(): BelongsTo
    {
        return $this->belongsTo(Deal::class);
    }
}
