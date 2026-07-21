<?php

return [

    'comtrade' => [
        'primary_key' => env('UN_COMTRADE_PRIMARY_KEY', ''),
        'secondary_key' => env('UN_COMTRADE_SECONDARY_KEY', ''),
    ],

    'eurostat' => [
        'key' => env('EUROSTAT_API_KEY', ''),
        'base_url' => env('EUROSTAT_BASE_URL', 'https://www.ec.europa.eu/eurostat/api/comext/dissemination'),
    ],

    'copernicus' => [
        'client_id' => env('COPERNICUS_CLIENT_ID', ''),
        'client_secret' => env('COPERNICUS_CLIENT_SECRET', ''),
    ],

];
