<?php

use Illuminate\Support\Facades\Schedule;
use App\Services\DataSources\WeatherService;
use App\Services\DataSources\ComtradeService;
use App\Services\DataSources\EurostatService;
use App\Services\DataSources\FaostatService;
use App\Services\DataSources\SatelliteService;
use Illuminate\Support\Facades\Log;

/*
|--------------------------------------------------------------------------
| Laravel Scheduler Config (Laravel 12)
|--------------------------------------------------------------------------
*/

// --- DAILY JOBS ---

// 1. Update daily weather forecast and precipitation indices
Schedule::call(function () {
    Log::info("Scheduler: Initiating daily Open-Meteo and CHIRPS weather feed synchronization...");
    $weather = new WeatherService();
    // Sync critical East African agri coordinates (e.g. Mombasa, Dar es Salaam, Addis Ababa)
    $weather->syncLocationWeather('Mombasa Port Hub', -4.0435, 39.6682);
    $weather->syncLocationWeather('Dar es Salaam Agri Hub', -6.7924, 39.2083);
    $weather->syncLocationWeather('Addis Ababa Coffee Highlands', 9.0300, 38.7400);
})->dailyAt('04:00')->onFailure(function () {
    Log::error("Scheduler: Daily weather synchronization job failed.");
});

// 2. Update daily exchange rates
Schedule::call(function () {
    Log::info("Scheduler: Updating currency conversions USD to TZS/KES/ETB...");
    // Local fallback/currency API sync logs
})->dailyAt('04:30');


// --- WEEKLY JOBS ---

// 3. Update trade statistics (UN Comtrade API)
Schedule::call(function () {
    Log::info("Scheduler: Synchronizing weekly UN Comtrade global agriculture trade statistics...");
    $comtrade = new ComtradeService();
    
    // Sourcing Avocado exports from Kenya (Reporter: 404, HS code: 080440)
    $comtrade->syncTradeData('404', '202601', 'X', '080440');
    
    // Sourcing Sesame exports from Tanzania (Reporter: 834, HS code: 120740)
    $comtrade->syncTradeData('834', '202601', 'X', '120740');
})->weeklyOn(1, '02:00')->onFailure(function () {
    Log::error("Scheduler: Weekly trade statistics synchronization failed.");
});

// 4. Update EU import statistics (Eurostat API)
Schedule::call(function () {
    Log::info("Scheduler: Synchronizing weekly Eurostat EU agricultural import statistics...");
    $eurostat = new EurostatService();
    
    // Sourcing EU imports of East African agricultural commodities
    $eurostat->syncEurostatImports('080440', '2024'); // Avocado HS code
    $eurostat->syncEurostatImports('120740', '2024'); // Sesame seeds HS code
})->weeklyOn(3, '02:00')->onFailure(function () {
    Log::error("Scheduler: Weekly Eurostat import statistics synchronization failed.");
});


// --- MONTHLY JOBS ---

// 4. Update FAOSTAT crop production datasets & Sentinel-2 NDVI vegetative indices
Schedule::call(function () {
    Log::info("Scheduler: Compiling monthly FAOSTAT crop production statistics and Copernicus Sentinel-2 NDVI metrics...");
    
    // Sync FAOSTAT Avocado production statistics for Kenya (Area: 114, Item: 572)
    $faostat = new FaostatService();
    $faostat->syncCropProduction('114', '572', 2025);

    // Sync Copernicus Sentinel-2 vegetation canopy metrics
    $satellite = new SatelliteService();
    // Coordinates representing high yield farm polygon
    $polygon = '[[[39.2, -6.8], [39.3, -6.8], [39.3, -6.7], [39.2, -6.7], [39.2, -6.8]]]';
    $satellite->syncSatelliteNDVI('Dar es Salaam Farm Lands', $polygon);
})->monthlyOn(1, '01:00');
