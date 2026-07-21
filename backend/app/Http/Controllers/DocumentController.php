<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\PlatformAuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class DocumentController extends Controller
{
    /**
     * List documents.
     */
    public function index(Request $request)
    {
        $query = Document::query();

        if ($request->has('deal_id') && !empty($request->deal_id)) {
            $query->where('deal_id', $request->deal_id);
        }

        $docs = $query->get();

        if ($docs->isEmpty()) {
            return response()->json([
                'message' => 'No records found',
                'data' => []
            ], 200);
        }

        return response()->json($docs);
    }

    /**
     * Upload a document and link it to local storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'deal_id' => 'nullable|exists:deals,id',
            'file' => 'required|file|mimes:pdf,doc,docx,jpg,png,xlsx|max:10240', // max 10MB
            'document_type' => 'required|string|in:NCNDA,Commission Agreement,Invoice,Contract,Certificate',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $originalName = $file->getClientOriginalName();
            
            // Store locally / S3 compatible depending on disk configuration
            $path = $file->store('trade-documents', 'public');

            $document = Document::create([
                'deal_id' => $request->deal_id,
                'file_name' => $originalName,
                'file_path' => Storage::url($path),
                'document_type' => $request->document_type,
            ]);

            PlatformAuditLog::create([
                'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
                'action_performed' => "Uploaded standard agricultural document: {$originalName} ({$request->document_type})",
                'target_table' => 'documents'
            ]);

            return response()->json($document, 201);
        }

        return response()->json(['error' => 'File payload missing'], 400);
    }

    /**
     * Remove a document.
     */
    public function destroy(Request $request, $id)
    {
        $doc = Document::find($id);

        if (!$doc) {
            return response()->json(['message' => 'No records found'], 404);
        }

        // Extract relative path from Storage URL to delete the physical asset
        $relativePath = str_replace('/storage/', '', $doc->file_path);
        if (Storage::disk('public')->exists($relativePath)) {
            Storage::disk('public')->delete($relativePath);
        }

        $name = $doc->file_name;
        $doc->delete();

        PlatformAuditLog::create([
            'user_email' => $request->user() ? $request->user()->email : 'system@eastafricaagri.com',
            'action_performed' => "Deleted document record: {$name}",
            'target_table' => 'documents'
        ]);

        return response()->json(['message' => 'Record successfully deleted']);
    }
}
