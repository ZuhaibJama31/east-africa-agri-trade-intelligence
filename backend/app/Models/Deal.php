<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Deal extends Model
{
    protected $fillable = [
        'buyer_id',
        'supplier_id',
        'product_id',
        'quantity',
        'deal_value',
        'commission_percentage',
        'commission_amount',
        'status',
        'contract_date',
        'shipment_date',
    ];

    protected $casts = [
        'deal_value' => 'decimal:2',
        'commission_percentage' => 'decimal:2',
        'commission_amount' => 'decimal:2',
        'contract_date' => 'date',
        'shipment_date' => 'date',
    ];

    /**
     * Auto-calculate commission amount on saving
     */
    protected static function booted()
    {
        static::saving(function ($deal) {
            $deal->commission_amount = $deal->deal_value * ($deal->commission_percentage / 100);
        });
    }

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(Buyer::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function commissionTrackings(): HasMany
    {
        return $this->hasMany(CommissionTracking::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class);
    }

    public function notesAndActivities(): HasMany
    {
        return $this->hasMany(NoteAndActivity::class);
    }
}
