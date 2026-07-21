<?php

namespace App\Http\Controllers;

use App\Models\Buyer;
use App\Models\PlatformAuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class BuyerController extends Controller
{
    /**
     * Display a listing of buyers with filtering and search.
     */
    public function index(Request $request)
    {
        $query = Buyer::query();

        // 1. Search
        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('company_name', 'ILIKE', "%{$search}%")
                  ->orWhere('country', 'ILIKE', "%{$search}%")
                  ->orWhere('contact_person', 'ILIKE', "%{$search}%")
                  ->orWhere('email', 'ILIKE', "%{$search}%");
            });
        }

        // 2. Filter
        if ($request->has('country') && !empty($request->country)) {
            $query->where('country', $request->country);
        }

        if ($request->has('status') && !empty($request->status)) {
            $query->where('status', $request->status);
        }

        // Pagination
        $perPage = $request->get('per_page', 15);
        $buyers = $query->latest()->paginate($perPage);

        // Strict empty validation
        if ($buyers->isEmpty()) {
            return response()->json([
                'message' => 'No records found',
                'data' => [],
                'total' => 0
            ], 200);
        }

        return response()->json($buyers);
    }

    /**
     * Store a newly created buyer.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'company_name' => 'required|string|max:255',
            'country' => 'required|string|max:255',
            'city' => 'nullable|string|max:255',
            'website' => 'nullable|url',
            'contact_person' => 'nullable|string|max:255',
            'position' => 'nullable|string|max:255',
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'whatsapp' => 'nullable|string',
            'linkedin' => 'nullable|url',
            'products_needed' => 'nullable|array',
            'import_countries' => 'nullable|array',
            'source' => 'nullable|string',
            'notes' => 'nullable|string',
            'status' => 'nullable|string|in:Active,Dormant',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $buyer = Buyer::create($request->all());

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Added new buyer: {$buyer->company_name}",
            'target_table' => 'buyers'
        ]);

        return response()->json($buyer, 201);
    }

    /**
     * Display the specified buyer.
     */
    public function show($id)
    {
        $buyer = Buyer::with('leads', 'deals')->find($id);

        if (!$buyer) {
            return response()->json(['message' => 'No records found'], 404);
        }

        return response()->json($buyer);
    }

    /**
     * Update the specified buyer.
     */
    public function update(Request $request, $id)
    {
        $buyer = Buyer::find($id);

        if (!$buyer) {
            return response()->json(['message' => 'No records found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'company_name' => 'sometimes|required|string|max:255',
            'country' => 'sometimes|required|string|max:255',
            'city' => 'nullable|string|max:255',
            'website' => 'nullable|url',
            'contact_person' => 'nullable|string|max:255',
            'position' => 'nullable|string|max:255',
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'whatsapp' => 'nullable|string',
            'linkedin' => 'nullable|url',
            'products_needed' => 'nullable|array',
            'import_countries' => 'nullable|array',
            'source' => 'nullable|string',
            'notes' => 'nullable|string',
            'status' => 'sometimes|required|string|in:Active,Dormant',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $buyer->update($request->all());

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Updated buyer details for: {$buyer->company_name}",
            'target_table' => 'buyers'
        ]);

        return response()->json($buyer);
    }

    /**
     * Remove the specified buyer.
     */
    public function destroy(Request $request, $id)
    {
        $buyer = Buyer::find($id);

        if (!$buyer) {
            return response()->json(['message' => 'No records found'], 404);
        }

        $name = $buyer->company_name;
        $buyer->delete();

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Deleted buyer profile: {$name}",
            'target_table' => 'buyers'
        ]);

        return response()->json(['message' => 'Record successfully deleted']);
    }
}
