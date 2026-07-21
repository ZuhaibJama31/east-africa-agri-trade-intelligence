<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TradeRecord extends Model
{
    protected $fillable = [
        'country',
        'partner_country',
        'hs_code',
        'product',
        'quantity',
        'trade_value',
        'year',
        'month',
        'source_name',
        'source_url',
        'collected_at',
        'last_updated',
        'confidence_score',
    ];

    protected $casts = [
        'quantity' => 'decimal:2',
        'trade_value' => 'decimal:2',
        'collected_at' => 'datetime',
        'last_updated' => 'datetime',
        'confidence_score' => 'decimal:2',
    ];
}
