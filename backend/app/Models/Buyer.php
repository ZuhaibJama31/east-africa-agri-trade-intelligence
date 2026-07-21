<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Buyer extends Model
{
    protected $fillable = [
        'company_name',
        'country',
        'city',
        'website',
        'contact_person',
        'position',
        'email',
        'phone',
        'whatsapp',
        'linkedin',
        'products_needed',
        'import_countries',
        'source',
        'notes',
        'status',
    ];

    protected $casts = [
        'products_needed' => 'array',
        'import_countries' => 'array',
    ];

    /**
     * Get the leads for this buyer.
     */
    public function leads(): HasMany
    {
        return $this->hasMany(Lead::class);
    }

    /**
     * Get the deals for this buyer.
     */
    public function deals(): HasMany
    {
        return $this->hasMany(Deal::class);
    }
}
