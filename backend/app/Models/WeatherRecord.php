<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WeatherRecord extends Model
{
    protected $fillable = [
        'location',
        'temperature',
        'rainfall',
        'recorded_date',
        'source_name',
        'source_url',
        'collected_at',
        'last_updated',
        'confidence_score',
    ];

    protected $casts = [
        'temperature' => 'decimal:2',
        'rainfall' => 'decimal:2',
        'recorded_date' => 'date',
        'collected_at' => 'datetime',
        'last_updated' => 'datetime',
        'confidence_score' => 'decimal:2',
    ];
}
