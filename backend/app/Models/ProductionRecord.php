<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductionRecord extends Model
{
    protected $fillable = [
        'country',
        'crop',
        'production_volume',
        'year',
        'source_name',
        'source_url',
        'collected_at',
        'last_updated',
        'confidence_score',
    ];

    protected $casts = [
        'production_volume' => 'decimal:2',
        'collected_at' => 'datetime',
        'last_updated' => 'datetime',
        'confidence_score' => 'decimal:2',
    ];
}
