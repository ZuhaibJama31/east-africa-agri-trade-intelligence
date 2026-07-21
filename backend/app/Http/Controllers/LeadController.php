<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\PlatformAuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class LeadController extends Controller
{
    /**
     * Display a list of active leads with status and priority filtering.
     */
    public function index(Request $request)
    {
        $query = Lead::with('buyer', 'product');

        if ($request->has('status') && !empty($request->status)) {
            $query->where('status', $request->status);
        }

        if ($request->has('priority') && !empty($request->priority)) {
            $query->where('priority', $request->priority);
        }

        $leads = $query->latest()->get();

        if ($leads->isEmpty()) {
            return response()->json([
                'message' => 'No records found',
                'data' => []
            ], 200);
        }

        return response()->json($leads);
    }

    /**
     * Store a new buyer lead.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'buyer_id' => 'required|exists:buyers,id',
            'product_id' => 'required|exists:products,id',
            'quantity' => 'nullable|string|max:255',
            'country_destination' => 'nullable|string|max:255',
            'status' => 'nullable|string|in:New,Contacted,Interested,Negotiating,Won,Lost',
            'priority' => 'nullable|string|in:Low,Medium,High',
            'source' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $lead = Lead::create($request->all());

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Logged new buyer lead for product ID {$lead->product_id}",
            'target_table' => 'leads'
        ]);

        return response()->json($lead, 201);
    }

    /**
     * Display lead details.
     */
    public function show($id)
    {
        $lead = Lead::with('buyer', 'product')->find($id);

        if (!$lead) {
            return response()->json(['message' => 'No records found'], 404);
        }

        return response()->json($lead);
    }

    /**
     * Update lead details.
     */
    public function update(Request $request, $id)
    {
        $lead = Lead::find($id);

        if (!$lead) {
            return response()->json(['message' => 'No records found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'buyer_id' => 'sometimes|required|exists:buyers,id',
            'product_id' => 'sometimes|required|exists:products,id',
            'quantity' => 'nullable|string|max:255',
            'country_destination' => 'nullable|string|max:255',
            'status' => 'sometimes|required|string|in:New,Contacted,Interested,Negotiating,Won,Lost',
            'priority' => 'sometimes|required|string|in:Low,Medium,High',
            'source' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $lead->update($request->all());

        return response()->json($lead);
    }

    /**
     * Delete lead.
     */
    public function destroy(Request $request, $id)
    {
        $lead = Lead::find($id);

        if (!$lead) {
            return response()->json(['message' => 'No records found'], 404);
        }

        $lead->delete();

        return response()->json(['message' => 'Record successfully deleted']);
    }
}
