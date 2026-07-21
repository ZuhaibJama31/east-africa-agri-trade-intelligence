<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Users Table (Admin Sanctum Auth)
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });

        // 2. Buyers Table
        Schema::create('buyers', function (Blueprint $table) {
            $table->id();
            $table->string('company_name');
            $table->string('country');
            $table->string('city')->nullable();
            $table->string('website')->nullable();
            $table->string('contact_person')->nullable();
            $table->string('position')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('whatsapp')->nullable();
            $table->string('linkedin')->nullable();
            $table->jsonb('products_needed')->nullable(); // JSON Array of products
            $table->jsonb('import_countries')->nullable(); // JSON Array of target origin countries
            $table->string('source')->nullable(); // directory, web search, exhibitor, etc.
            $table->text('notes')->nullable();
            $table->string('status')->default('Active'); // Active, Dormant
            $table->timestamps();

            // Indexing for search
            $table->index(['company_name', 'country', 'status']);
        });

        // 3. Suppliers Table
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->string('company_name');
            $table->string('country');
            $table->string('region')->nullable();
            $table->string('contact_person')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('whatsapp')->nullable();
            $table->jsonb('products')->nullable(); // JSON Array
            $table->string('capacity')->nullable(); // annual processing limit
            $table->jsonb('certifications')->nullable(); // GlobalGAP, Organic, Halal etc
            $table->jsonb('documents')->nullable(); // compliance certificates
            $table->string('source')->nullable();
            $table->text('notes')->nullable();
            $table->string('status')->default('Active');
            $table->timestamps();

            $table->index(['company_name', 'country', 'status']);
        });

        // 4. Products Catalog Table
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g. Bird Eye Chilli, Avocado, Sesame
            $table->string('category')->nullable();
            $table->string('hs_code', 10)->nullable();
            $table->timestamps();

            $table->index(['name', 'hs_code']);
        });

        // 5. Leads Table (Tracking opportunities)
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('buyer_id')->constrained('buyers')->onDelete('cascade');
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->string('quantity')->nullable();
            $table->string('country_destination')->nullable();
            $table->string('status')->default('New'); // New, Contacted, Interested, Negotiating, Won, Lost
            $table->string('priority')->default('Medium'); // Low, Medium, High
            $table->string('source')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['status', 'priority']);
        });

        // 6. Deals Table
        Schema::create('deals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('buyer_id')->constrained('buyers')->onDelete('cascade');
            $table->foreignId('supplier_id')->constrained('suppliers')->onDelete('cascade');
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->string('quantity')->nullable();
            $table->decimal('deal_value', 15, 2)->default(0.00);
            $table->decimal('commission_percentage', 5, 2)->default(2.50);
            $table->decimal('commission_amount', 15, 2)->default(0.00);
            $table->string('status')->default('Draft'); // Draft, Active, Shipped, Settled, Cancelled
            $table->date('contract_date')->nullable();
            $table->date('shipment_date')->nullable();
            $table->timestamps();

            $table->index(['status', 'contract_date']);
        });

        // 7. Commission Tracking Table
        Schema::create('commission_trackings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('deal_id')->constrained('deals')->onDelete('cascade');
            $table->decimal('amount', 15, 2)->default(0.00);
            $table->string('payment_status')->default('Pending'); // Pending, Paid, Partially Paid
            $table->date('payment_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('payment_status');
        });

        // 8. Document Management Table
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('deal_id')->nullable()->constrained('deals')->onDelete('set null');
            $table->string('file_name');
            $table->string('file_path');
            $table->string('document_type'); // NCNDA, Commission Agreement, Invoice, Contract, Certificate
            $table->timestamps();
        });

        // 9. Notes and Activities (CRM Timeline)
        Schema::create('notes_and_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('deal_id')->nullable()->constrained('deals')->onDelete('cascade');
            $table->string('activity_type'); // Call, Email, Meeting, Follow up, Note
            $table->text('description');
            $table->timestamps();
        });

        // 10. Real Trade Records (Comtrade/Eurostat Data Store)
        Schema::create('trade_records', function (Blueprint $table) {
            $table->id();
            $table->string('country');
            $table->string('partner_country')->nullable();
            $table->string('hs_code', 10)->nullable();
            $table->string('product')->nullable();
            $table->decimal('quantity', 15, 2)->nullable();
            $table->decimal('trade_value', 15, 2)->nullable();
            $table->integer('year');
            $table->integer('month')->nullable();
            
            // Standard integration audit fields
            $table->string('source_name');
            $table->string('source_url')->nullable();
            $table->timestamp('collected_at')->useCurrent();
            $table->timestamp('last_updated')->nullable();
            $table->decimal('confidence_score', 5, 2)->default(100.00);
            $table->timestamps();

            $table->index(['country', 'hs_code', 'year']);
        });

        // 11. Weather/Climate Records (Open-Meteo & CHIRPS Data Store)
        Schema::create('weather_records', function (Blueprint $table) {
            $table->id();
            $table->string('location');
            $table->decimal('temperature', 5, 2)->nullable();
            $table->decimal('rainfall', 8, 2)->nullable();
            $table->date('recorded_date');
            
            // Standard integration audit fields
            $table->string('source_name');
            $table->string('source_url')->nullable();
            $table->timestamp('collected_at')->useCurrent();
            $table->timestamp('last_updated')->nullable();
            $table->decimal('confidence_score', 5, 2)->default(100.00);
            $table->timestamps();

            $table->index(['location', 'recorded_date']);
        });

        // 12. Crop Production Statistics (FAOSTAT Data Store)
        Schema::create('production_records', function (Blueprint $table) {
            $table->id();
            $table->string('country');
            $table->string('crop');
            $table->decimal('production_volume', 15, 2)->nullable(); // tons
            $table->integer('year');

            // Standard integration audit fields
            $table->string('source_name');
            $table->string('source_url')->nullable();
            $table->timestamp('collected_at')->useCurrent();
            $table->timestamp('last_updated')->nullable();
            $table->decimal('confidence_score', 5, 2)->default(100.00);
            $table->timestamps();

            $table->index(['country', 'crop', 'year']);
        });

        // 13. Satellite Vegetation Metrics (Copernicus Sentinel NDVI Data Store)
        Schema::create('satellite_records', function (Blueprint $table) {
            $table->id();
            $table->string('location');
            $table->decimal('ndvi', 5, 4)->nullable(); // Normalized Difference Vegetation Index
            $table->text('vegetation_health')->nullable();
            $table->text('crop_conditions')->nullable();
            $table->date('observation_date');

            // Standard integration audit fields
            $table->string('source_name');
            $table->string('source_url')->nullable();
            $table->timestamp('collected_at')->useCurrent();
            $table->timestamp('last_updated')->nullable();
            $table->decimal('confidence_score', 5, 2)->default(100.00);
            $table->timestamps();

            $table->index(['location', 'observation_date']);
        });

        // 14. Global Platform Audit Logs Table
        Schema::create('platform_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->string('user_email');
            $table->text('action_performed');
            $table->string('target_table')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('platform_audit_logs');
        Schema::dropIfExists('satellite_records');
        Schema::dropIfExists('production_records');
        Schema::dropIfExists('weather_records');
        Schema::dropIfExists('trade_records');
        Schema::dropIfExists('notes_and_activities');
        Schema::dropIfExists('documents');
        Schema::dropIfExists('commission_trackings');
        Schema::dropIfExists('deals');
        Schema::dropIfExists('leads');
        Schema::dropIfExists('products');
        Schema::dropIfExists('suppliers');
        Schema::dropIfExists('buyers');
        Schema::dropIfExists('users');
    }
};
