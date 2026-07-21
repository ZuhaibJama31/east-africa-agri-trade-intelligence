<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use App\Models\PlatformAuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SupplierController extends Controller
{
    /**
     * Display a listing of suppliers with filtering and search.
     */
    public function index(Request $request)
    {
        $query = Supplier::query();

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
        $suppliers = $query->latest()->paginate($perPage);

        // Empty validation
        if ($suppliers->isEmpty()) {
            return response()->json([
                'message' => 'No records found',
                'data' => [],
                'total' => 0
            ], 200);
        }

        return response()->json($suppliers);
    }

    /**
     * Store a newly created supplier.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'company_name' => 'required|string|max:255',
            'country' => 'required|string|max:255',
            'region' => 'nullable|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'whatsapp' => 'nullable|string',
            'products' => 'nullable|array',
            'capacity' => 'nullable|string',
            'certifications' => 'nullable|array',
            'documents' => 'nullable|array',
            'source' => 'nullable|string',
            'notes' => 'nullable|string',
            'status' => 'nullable|string|in:Active,Dormant',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $supplier = Supplier::create($request->all());

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Added new supplier: {$supplier->company_name}",
            'target_table' => 'suppliers'
        ]);

        return response()->json($supplier, 201);
    }

    /**
     * Display the specified supplier.
     */
    public function show($id)
    {
        $supplier = Supplier::with('deals')->find($id);

        if (!$supplier) {
            return response()->json(['message' => 'No records found'], 404);
        }

        return response()->json($supplier);
    }

    /**
     * Update the specified supplier.
     */
    public function update(Request $request, $id)
    {
        $supplier = Supplier::find($id);

        if (!$supplier) {
            return response()->json(['message' => 'No records found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'company_name' => 'sometimes|required|string|max:255',
            'country' => 'sometimes|required|string|max:255',
            'region' => 'nullable|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'whatsapp' => 'nullable|string',
            'products' => 'nullable|array',
            'capacity' => 'nullable|string',
            'certifications' => 'nullable|array',
            'documents' => 'nullable|array',
            'source' => 'nullable|string',
            'notes' => 'nullable|string',
            'status' => 'sometimes|required|string|in:Active,Dormant',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $supplier->update($request->all());

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Updated supplier profile: {$supplier->company_name}",
            'target_table' => 'suppliers'
        ]);

        return response()->json($supplier);
    }

    /**
     * Remove the specified supplier.
     */
    public function destroy(Request $request, $id)
    {
        $supplier = Supplier::find($id);

        if (!$supplier) {
            return response()->json(['message' => 'No records found'], 404);
        }

        $name = $supplier->company_name;
        $supplier->delete();

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Deleted supplier profile: {$name}",
            'target_table' => 'suppliers'
        ]);

        return response()->json(['message' => 'Record successfully deleted']);
    }
}
