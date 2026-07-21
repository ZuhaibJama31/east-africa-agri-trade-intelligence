<?php

namespace App\Services\DataSources;

use App\Models\TradeRecord;
use Exception;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class EurostatService
{
    /**
     * Eurostat Comext API Base URL
     */
    protected string $baseUrl;

    /**
      * Current dataset: International trade of EU and non-EU countries
      * since 2002 by HS2-4-6
      */
    protected string $dataset = 'DS-059341';

    /**
     * SDMX 2.1 dimension order for Comext datasets:
     * FREQ.REPORTER.PARTNER.PRODUCT.FLOW.INDICATORS
     */
    protected const DIMENSIONS = [
        'freq',
        'reporter',
        'partner',
        'product',
        'flow',
        'indicators',
    ];

    public function __construct()
    {
        $this->baseUrl = config(
            'services.eurostat.base_url',
            'https://www.ec.europa.eu/eurostat/api/comext/dissemination'
        );
    }

    /**
     * Synchronize Eurostat import data
     */
    public function syncEurostatImports(
        string $hsCode,
        string $year,
        ?string $reporter = 'EU27_2020',
        ?string $partner = null,
        ?string $freq = 'A'
    ): array {

        try {

            $response = $this->fetchDataset($hsCode, $year, $reporter, $partner, $freq);

            if (!$response->successful()) {

                $body = $response->body();

                if ($response->status() === 413) {

                    Log::warning('Eurostat extraction too big - dataset requires specific SDMX filters not yet implemented');

                    return [

                        'status' => 'error',

                        'message' => 'Eurostat Comext dataset requires specific SDMX dimension filters. Use Comtrade for EU import data until Eurostat filters are configured.'

                    ];

                }

                throw new Exception(
                    "HTTP {$response->status()}\n" . $body
                );

            }

            $json = $response->json();

            if (empty($json)) {

                return [
                    'status' => 'success',
                    'records_synced' => 0,
                    'message' => 'Empty response from Eurostat'
                ];

            }

            $records = $this->parseDataset(
                $json,
                $hsCode,
                $year
            );

            $count = 0;

            foreach ($records as $record) {

                TradeRecord::updateOrCreate(

                    [

                        'country'          => $record['country'],
                        'partner_country'  => $record['partner_country'],
                        'hs_code'          => $record['hs_code'],
                        'year'             => $record['year'],
                        'month'            => $record['month'],
                        'source_name'      => $record['source_name'],

                    ],

                    $record

                );

                $count++;

            }

            return [

                'status' => 'success',

                'records_synced' => $count,

                'message' => "Successfully imported {$count} records."

            ];

        }

        catch (Exception $e) {

            Log::error(

                'Eurostat Sync Failed',

                [

                    'message' => $e->getMessage(),

                    'trace' => $e->getTraceAsString()

                ]

            );

            return [

                'status' => 'error',

                'message' => $e->getMessage()

            ];

        }

    }

    /**
     * Request Eurostat API using SDMX 2.1 dot-separated dimensions.
     *
     * Dimension order: FREQ.REPORTER.PARTNER.PRODUCT.FLOW.INDICATORS
     */
    protected function fetchDataset(
        string $hsCode,
        string $year,
        ?string $reporter = 'EU27_2020',
        ?string $partner = null,
        ?string $freq = 'A'
    ) {

        $dimensions = [
            'freq'      => $freq ?? '',
            'reporter'  => $reporter ?? '',
            'partner'   => $partner ?? '',
            'product'   => $hsCode,
            'flow'      => '1', // 1 = Import, 2 = Export
            'indicators'=> 'VAL_EURO',
        ];

        $path = implode('.', array_map(static fn ($v) => $v ?? '', $dimensions));

        $url = "{$this->baseUrl}/sdmx/2.1/data/{$this->dataset}/{$path}";

        Log::info('Eurostat Request', [

            'url' => $url,

            'hs' => $hsCode,

            'year' => $year

        ]);

        return Http::retry(

                3,

                2000

            )

            ->timeout(60)

            ->acceptJson()

            ->get(

                $url,

                [

                    'format' => 'JSON',

                    'lang' => 'en',

                    'startPeriod' => $year,

                    'endPeriod' => $year,

                ]

            );

    }

    /**
     * Parse Eurostat SDMX JSON
     */
    protected function parseDataset(
        array $json,
        string $hsCode,
        string $year
    ): array {

        $records = [];

        /**
         * Example parser.
         *
         * Replace with actual SDMX mapping.
         */

        if (!isset($json['value'])) {

            return [];

        }

        foreach ($json['value'] as $index => $value) {

            $records[] = [

                'country' => 'European Union',

                'partner_country' => 'Unknown',

                'hs_code' => $hsCode,

                'product' => "HS {$hsCode}",

                'quantity' => null,

                'trade_value' => (float)$value,

                'year' => (int)$year,

                'month' => null,

                'source_name' => 'Eurostat',

                'source_url' => "{$this->baseUrl}/sdmx/2.1/data",

                'confidence_score' => 100,

                'collected_at' => now(),

                'last_updated' => now(),

            ];

        }

        return $records;

    }

    /**
     * Discover available datasets.
     */
    public function listDatasets(): array
    {

        $response = Http::timeout(60)

            ->get(

                "{$this->baseUrl}/sdmx/2.1/dataflow/ESTAT/all"

            );

        if (!$response->successful()) {

            throw new Exception(

                "Unable to fetch dataflows."

            );

        }

        return $response->json();

    }

}