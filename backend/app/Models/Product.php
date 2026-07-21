<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'name',
        'category',
        'hs_code',
    ];

    /**
     * Get the leads associated with this product.
     */
    public function leads(): HasMany
    {
        return $this->hasMany(Lead::class);
    }

    /**
     * Get the deals associated with this product.
     */
    public function deals(): HasMany
    {
        return $this->hasMany(Deal::class);
    }
}
