<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BuyerController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\DealController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SyncController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public Authentication
Route::get('/', function () {
    return response()->json([
        'message' => 'API is running',
        'status' => 'ok',
    ]);
});

Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);

Route::post('/login', [AuthController::class, 'login'])->name('login');

// Public B2B Data Sync & Portal endpoints
Route::get('/data', [DashboardController::class, 'getPlatformData']);

Route::post('/exporters', function (\Illuminate\Http\Request $request) {
    $supplier = \App\Models\Supplier::create([
        'company_name' => $request->companyName ?? 'Unnamed Exporter',
        'country' => $request->country ?? 'Tanzania',
        'region' => !empty($request->warehouseLocations) ? $request->warehouseLocations[0] : 'Dar es Salaam Hub',
        'contact_person' => 'Export Contact',
        'email' => $request->contactEmail ?? '',
        'phone' => $request->contactPhone ?? '',
        'whatsapp' => $request->contactPhone ?? '',
        'products' => $request->productsOffered ?? [],
        'capacity' => (string) ($request->annualCapacityTons ?? 0),
        'certifications' => $request->certifications ?? [],
        'documents' => $request->verificationDocuments ?? [],
        'source' => 'web_portal',
        'notes' => 'Self-registered through trade intelligence portal.',
        'status' => 'Pending',
    ]);
    return response()->json([
        'id' => (string) $supplier->id,
        'companyName' => $supplier->company_name,
        'country' => $supplier->country,
        'productsOffered' => $supplier->products ?? [],
        'annualCapacityTons' => (int) ($supplier->capacity ?? 0),
        'warehouseLocations' => [$supplier->region ?? 'Dar es Salaam Hub'],
        'hasProcessingPlant' => true,
        'certifications' => $supplier->certifications ?? [],
        'contactPhone' => $supplier->phone ?? '',
        'contactEmail' => $supplier->email ?? '',
        'verificationBadge' => false,
        'verificationDocuments' => $supplier->documents ?? [],
        'isApprovedByAdmin' => false,
        'createdAt' => $supplier->created_at->toIso8601String(),
    ]);
});

Route::post('/exporters/approve', function (\Illuminate\Http\Request $request) {
    $supplier = \App\Models\Supplier::find($request->id);
    if ($supplier) {
        $supplier->status = 'Active';
        $supplier->save();
        
        \App\Models\PlatformAuditLog::create([
            'user_email' => 'admin@eastafricaagri.com',
            'action_performed' => "Approved verification badge for: {$supplier->company_name}",
            'target_table' => 'suppliers'
        ]);
    }
    return response()->json(['success' => true]);
});

Route::post('/crm/deal', function (\Illuminate\Http\Request $request) {
    $supplier = \App\Models\Supplier::first() ?: \App\Models\Supplier::create(['company_name' => 'Default Supplier', 'country' => 'Kenya']);
    $product = \App\Models\Product::first() ?: \App\Models\Product::create(['name' => 'Avocado']);

    $val = (float) ($request->contractValueUsd ?? 0);
    $rate = (float) ($request->commissionRatePercentage ?? 2.5);
    $comm = $val * ($rate / 100);

    $deal = \App\Models\Deal::create([
        'buyer_id' => $request->buyerId,
        'supplier_id' => $supplier->id,
        'product_id' => $product->id,
        'quantity' => 'Bulk shipment',
        'deal_value' => $val,
        'commission_percentage' => $rate,
        'commission_amount' => $comm,
        'status' => 'Draft',
        'contract_date' => date('Y-m-d'),
    ]);

    \App\Models\PlatformAuditLog::create([
        'user_email' => 'techwarsame@gmail.com',
        'action_performed' => "Logged new trade deal pipeline: " . ($request->dealName ?? 'New Trade Deal'),
        'target_table' => 'deals'
    ]);

    return response()->json([
        'id' => (string) $deal->id,
        'buyerId' => (string) $deal->buyer_id,
        'buyerName' => $request->buyerName ?? 'Buyer',
        'dealName' => $request->dealName ?? 'New Trade Deal',
        'stage' => 'new_lead',
        'contractValueUsd' => $val,
        'commissionRatePercentage' => $rate,
        'commissionEarnedUsd' => $comm,
        'lastInteractionAt' => $deal->updated_at->toIso8601String(),
        'createdAt' => $deal->created_at->toIso8601String(),
    ]);
});

Route::post('/crm/deal/update-stage', function (\Illuminate\Http\Request $request) {
    $deal = \App\Models\Deal::find($request->id);
    if ($deal) {
        $oldStatus = $deal->status;
        
        $status = 'Draft';
        if ($request->stage === 'new_lead') {
            $status = 'Draft';
        } elseif ($request->stage === 'negotiating') {
            $status = 'Active';
        } elseif ($request->stage === 'contract_sent') {
            $status = 'Shipped';
        } elseif ($request->stage === 'won') {
            $status = 'Settled';
        } elseif ($request->stage === 'lost') {
            $status = 'Cancelled';
        }
        
        $deal->status = $status;
        $deal->save();
        
        \App\Models\PlatformAuditLog::create([
            'user_email' => 'techwarsame@gmail.com',
            'action_performed' => "Updated CRM Deal [{$deal->id}] stage from {$oldStatus} to {$status}",
            'target_table' => 'deals'
        ]);
    }
    return response()->json(['success' => true]);
});

Route::post('/crm/activity', function (\Illuminate\Http\Request $request) {
    $act = \App\Models\NoteAndActivity::create([
        'deal_id' => $request->dealId,
        'activity_type' => $request->activityType ?? 'Note',
        'description' => $request->description ?? '',
    ]);

    return response()->json([
        'id' => (string) $act->id,
        'dealId' => (string) $act->deal_id,
        'activityType' => strtolower($act->activity_type),
        'description' => $act->description,
        'isCompleted' => true,
        'createdAt' => $act->created_at->toIso8601String(),
    ]);
});

// Protected Brokerage Dashboard endpoints
Route::middleware('auth:sanctum')->group(function () {
    
    // Auth Sessions
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // 1. Dashboard Overview Analytics
    Route::get('/dashboard', [DashboardController::class, 'getAnalytics']);

    // 2. Buyers (Directory and CRUD)
    Route::apiResource('buyers', BuyerController::class);

    // 3. Suppliers (Agribusinesses)
    Route::apiResource('suppliers', SupplierController::class);

    // 4. Products Catalog
    Route::apiResource('products', ProductController::class);

    // 5. Leads (Opportunities)
    Route::apiResource('leads', LeadController::class);

    // 6. Deals Pipeline
    Route::apiResource('deals', DealController::class);
    Route::post('/deals/update-stage', [DealController::class, 'updateStage']);

    // 7. Document Locker
    Route::apiResource('documents', DocumentController::class)->only(['index', 'store', 'destroy']);
    
});

// Public Data Sync Endpoints (manual trigger for scheduled data sources)
Route::post('/sync/weather', [SyncController::class, 'weather']);
Route::post('/sync/comtrade', [SyncController::class, 'comtrade']);
Route::post('/sync/eurostat', [SyncController::class, 'eurostat']);
Route::post('/sync/faostat', [SyncController::class, 'faostat']);
Route::post('/sync/satellite', [SyncController::class, 'satellite']);
