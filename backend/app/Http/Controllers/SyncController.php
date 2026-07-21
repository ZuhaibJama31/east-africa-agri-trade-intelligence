<?php

namespace App\Http\Controllers;

use App\Services\DataSources\WeatherService;
use App\Services\DataSources\ComtradeService;
use App\Services\DataSources\EurostatService;
use App\Services\DataSources\FaostatService;
use App\Services\DataSources\SatelliteService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class SyncController extends Controller
{
    public function weather()
    {
        $service = new WeatherService();
        $results = [];
        
        $results[] = $service->syncLocationWeather('Mombasa Port Hub', -4.0435, 39.6682);
        $results[] = $service->syncLocationWeather('Dar es Salaam Agri Hub', -6.7924, 39.2083);
        $results[] = $service->syncLocationWeather('Addis Ababa Coffee Highlands', 9.0300, 38.7400);
        
        Log::info('Manual weather sync triggered', $results);
        
        return response()->json([
            'status' => 'success',
            'service' => 'Open-Meteo',
            'results' => $results
        ]);
    }

    public function comtrade()
    {
        $service = new ComtradeService();
        
        $results = [];
        $results[] = $service->syncTradeData('404', '202601', 'X', '080440'); // Kenya Avocado
        $results[] = $service->syncTradeData('834', '202601', 'X', '120740'); // Tanzania Sesame
        
        Log::info('Manual Comtrade sync triggered', $results);
        
        return response()->json([
            'status' => 'success',
            'service' => 'UN Comtrade',
            'results' => $results
        ]);
    }

    public function eurostat()
    {
        $service = new EurostatService();
        
        $results = [];
        $results[] = $service->syncEurostatImports('080440', '2024'); // Avocado
        $results[] = $service->syncEurostatImports('120740', '2024'); // Sesame
        
        Log::info('Manual Eurostat sync triggered', $results);
        
        return response()->json([
            'status' => 'success',
            'service' => 'Eurostat',
            'results' => $results
        ]);
    }

    public function faostat()
    {
        $service = new FaostatService();
        
        $results = [];
        $results[] = $service->syncCropProduction('114', '572', 2025); // Kenya Avocado
        $results[] = $service->syncCropProduction('834', '279', 2025); // Tanzania Coffee
        
        Log::info('Manual FAOSTAT sync triggered', $results);
        
        return response()->json([
            'status' => 'success',
            'service' => 'FAOSTAT',
            'results' => $results
        ]);
    }

    public function satellite(Request $request)
    {
        $service = new SatelliteService();
        
        $polygon = $request->input('polygon', '[[[39.2, -6.8], [39.3, -6.8], [39.3, -6.7], [39.2, -6.7], [39.2, -6.8]]]');
        $region = $request->input('region', 'Dar es Salaam Farm Lands');
        
        $result = $service->syncSatelliteNDVI($region, $polygon);
        
        Log::info('Manual Copernicus Sentinel sync triggered', $result);
        
        return response()->json([
            'status' => 'success',
            'service' => 'Copernicus Sentinel-2',
            'result' => $result
        ]);
    }
}
