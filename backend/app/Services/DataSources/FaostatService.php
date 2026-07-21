<?php

namespace App\Services\DataSources;

use App\Models\ProductionRecord;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Exception;

class FaostatService
{
    protected string $baseUrl;

    public function __construct()
    {
        $this->baseUrl = env('FAOSTAT_BASE_URL', 'http://fenixservices.fao.org/faostat/api/v1/');
    }

    /**
     * Fetch crop harvest volumes (in metric tons) for specified countries and crops.
     */
    public function syncCropProduction(string $countryCode, string $cropCode, int $year): array
    {
        try {
            // Fetch from FAOSTAT data services
            $response = Http::timeout(30)->get("{$this->baseUrl}en/data/QC/{$countryCode}", [
                'year' => $year,
                'element' => '5510', // Code for Production volume in Tons
                'item' => $cropCode, // Code for item (e.g. Avocado, Sesame, etc.)
            ]);

            if ($response->failed()) {
                throw new Exception("FAOSTAT service returned status: " . $response->status());
            }

            $data = $response->json();
            $records = $data['data'] ?? [];

            if (empty($records)) {
                return ['status' => 'success', 'records_synced' => 0, 'message' => 'No production records found for the selection'];
            }

            $syncedCount = 0;

            foreach ($records as $item) {
                $cleanRecord = [
                    'country' => $item['area'] ?? 'Tanzania',
                    'crop' => $item['item'] ?? 'Sourced Crop',
                    'production_volume' => (float) ($item['value'] ?? 0.00),
                    'year' => (int) ($item['year'] ?? $year),
                    'source_name' => 'FAOSTAT API',
                    'source_url' => $this->baseUrl,
                    'collected_at' => now(),
                    'last_updated' => now(),
                    'confidence_score' => 97.20,
                ];

                ProductionRecord::updateOrCreate(
                    [
                        'country' => $cleanRecord['country'],
                        'crop' => $cleanRecord['crop'],
                        'year' => $cleanRecord['year'],
                        'source_name' => $cleanRecord['source_name']
                    ],
                    $cleanRecord
                );

                $syncedCount++;
            }

            return [
                'status' => 'success',
                'records_synced' => $syncedCount,
                'message' => 'FAOSTAT crop production indices compiled'
            ];

        } catch (Exception $e) {
            Log::error("FAOSTAT Sync Error: " . $e->getMessage());
            return [
                'status' => 'error',
                'message' => 'Failed to synchronize with FAOSTAT: ' . $e->getMessage()
            ];
        }
    }
}
