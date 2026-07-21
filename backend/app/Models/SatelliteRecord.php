<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SatelliteRecord extends Model
{
    protected $fillable = [
        'location',
        'ndvi',
        'vegetation_health',
        'crop_conditions',
        'observation_date',
        'source_name',
        'source_url',
        'collected_at',
        'last_updated',
        'confidence_score',
    ];

    protected $casts = [
        'ndvi' => 'decimal:4',
        'observation_date' => 'date',
        'collected_at' => 'datetime',
        'last_updated' => 'datetime',
        'confidence_score' => 'decimal:2',
    ];
}
