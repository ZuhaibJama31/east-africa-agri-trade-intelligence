<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => 'East Africa Agri Trade Intelligence API Server',
        'status' => 'Up',
        'version' => '1.0.0'
    ]);
});
