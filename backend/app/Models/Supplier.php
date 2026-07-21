<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplier extends Model
{
    protected $fillable = [
        'company_name',
        'country',
        'region',
        'contact_person',
        'email',
        'phone',
        'whatsapp',
        'products',
        'capacity',
        'certifications',
        'documents',
        'source',
        'notes',
        'status',
    ];

    protected $casts = [
        'products' => 'array',
        'certifications' => 'array',
        'documents' => 'array',
    ];

    /**
     * Get the deals for this supplier.
     */
    public function deals(): HasMany
    {
        return $this->hasMany(Deal::class);
    }
}
