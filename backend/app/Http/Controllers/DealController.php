<?php

namespace App\Http\Controllers;

use App\Models\Deal;
use App\Models\PlatformAuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DealController extends Controller
{
    /**
     * Display deals.
     */
    public function index(Request $request)
    {
        $query = Deal::with('buyer', 'supplier', 'product', 'commissionTrackings', 'notesAndActivities');

        if ($request->has('status') && !empty($request->status)) {
            $query->where('status', $request->status);
        }

        $deals = $query->latest()->get();

        if ($deals->isEmpty()) {
            return response()->json([
                'message' => 'No records found',
                'data' => []
            ], 200);
        }

        return response()->json($deals);
    }

    /**
     * Store new deal contract and trigger commission calculations.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'buyer_id' => 'required|exists:buyers,id',
            'supplier_id' => 'required|exists:suppliers,id',
            'product_id' => 'required|exists:products,id',
            'quantity' => 'nullable|string',
            'deal_value' => 'required|numeric|min:0',
            'commission_percentage' => 'nullable|numeric|min:0|max:100',
            'status' => 'nullable|string|max:255',
            'contract_date' => 'nullable|date',
            'shipment_date' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $deal = Deal::create($request->all());

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Logged new trade deal with projected value: \${$deal->deal_value} USD",
            'target_table' => 'deals'
        ]);

        return response()->json($deal, 201);
    }

    /**
     * Show deal with related logs.
     */
    public function show($id)
    {
        $deal = Deal::with('buyer', 'supplier', 'product', 'commissionTrackings', 'documents', 'notesAndActivities')->find($id);

        if (!$deal) {
            return response()->json(['message' => 'No records found'], 404);
        }

        return response()->json($deal);
    }

    /**
     * Update deal status or contract fields.
     */
    public function update(Request $request, $id)
    {
        $deal = Deal::find($id);

        if (!$deal) {
            return response()->json(['message' => 'No records found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'buyer_id' => 'sometimes|required|exists:buyers,id',
            'supplier_id' => 'sometimes|required|exists:suppliers,id',
            'product_id' => 'sometimes|required|exists:products,id',
            'quantity' => 'nullable|string',
            'deal_value' => 'sometimes|required|numeric|min:0',
            'commission_percentage' => 'sometimes|required|numeric|min:0|max:100',
            'status' => 'sometimes|required|string|max:255',
            'contract_date' => 'nullable|date',
            'shipment_date' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $oldStatus = $deal->status;
        $deal->update($request->all());

        if ($oldStatus !== $deal->status) {
            PlatformAuditLog::create([
                'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
                'action_performed' => "Shifted deal status from [{$oldStatus}] to [{$deal->status}]",
                'target_table' => 'deals'
            ]);
        }

        return response()->json($deal);
    }

    /**
     * Shift stage specifically.
     */
    public function updateStage(Request $request)
    {
        $request->validate([
            'id' => 'required|exists:deals,id',
            'stage' => 'required|string',
        ]);

        $deal = Deal::find($request->id);
        $oldStage = $deal->status;
        $deal->status = $request->stage;
        $deal->save();

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Updated deal [ID: {$deal->id}] stage from [{$oldStage}] to [{$deal->status}]",
            'target_table' => 'deals'
        ]);

        return response()->json($deal);
    }

    /**
     * Delete deal records.
     */
    public function destroy(Request $request, $id)
    {
        $deal = Deal::find($id);

        if (!$deal) {
            return response()->json(['message' => 'No records found'], 404);
        }

        $deal->delete();

        return response()->json(['message' => 'Record successfully deleted']);
    }
}
