<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Lead extends Model
{
    protected $fillable = [
        'buyer_id',
        'product_id',
        'quantity',
        'country_destination',
        'status',
        'priority',
        'source',
        'notes',
    ];

    /**
     * Get the buyer that owns the lead.
     */
    public function buyer(): BelongsTo
    {
        return $this->belongsTo(Buyer::class);
    }

    /**
     * Get the product requested in the lead.
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
