# East Africa Agri Trade Intelligence
## Production-Grade SaaS Platform Architecture & Blueprint

This document specifies the technical and business architecture for the **East Africa Agri Trade Intelligence** SaaS platform. The platform is engineered to connect East African agricultural exporters directly with verified international buyers, utilizing real-time trade data analytics, satellite weather intelligence, and search-grounded Gemini AI services.

---

## 1. Executive Summary & Value Proposition

### 1.1 The Market Problem
Agricultural exporters in East Africa (Tanzania, Kenya, Uganda, Ethiopia, Rwanda, Somalia, Malawi, and Mozambique) suffer from:
1. **Asymmetric Information:** Lack of access to real international buyer lists, leading to reliance on exploitative brokers.
2. **Volatile Market Intelligence:** Minimal visibility into real-time commodity prices, supply season schedules, or import/export trends.
3. **Ineffective Risk Management:** No local CRM tools to manage export leads, track compliance documents, or score opportunities.

### 1.2 The Platform Solution
"East Africa Agri Trade Intelligence" is a high-performance B2B SaaS platform that provides:
* **Verified Buyer Directory:** Dynamic, search-grounded intelligence on global food processors and importers.
* **Agricultural Intelligence Pipeline:** Continuous meteorological feeds (Open-Meteo, NASA POWER, CHIRPS) mapping weather anomalies to projected crop yields and harvest windows.
* **Trade Analytics Hub:** Direct ingestion from UN Comtrade, Eurostat, and regional trade registries.
* **In-App CRM & Deal Tracking:** Custom lead pipelines, task schedulers, and commission-on-successful-introduction trackers.

### 1.3 Monetization Model
1. **SaaS Subscription:** Tiers (Growth, Professional, Enterprise) for exporters based on lead exports, advanced satellite telemetry, and AI market opportunity notifications.
2. **Commission Brokerage:** 1.5% to 3.0% finder's fee on verified trade contracts facilitated through the platform's introduction engine.

---

## 2. Product Scope (Phase 1)

### 2.1 Targeted Commodities
* **Dried Bird Eye Chilli** (HS: 090422)
* **Avocado** (HS: 080440)
* **Sesame Seeds** (HS: 120740)
* **Coffee** (HS: 090111)
* **Cashew Nuts** (HS: 080131 / 080132)
* **Macadamia Nuts** (HS: 080261 / 080262)
* **Ginger** (HS: 091011 / 091012)
* **Frankincense & Myrrh** (HS: 130190)

### 2.2 Regional Focus
* **Tanzania** (Dar es Salaam Port, Southern Highlands avocado clusters)
* **Kenya** (Mombasa Port, Central highlands horticulture, Meru macadamia)
* **Uganda** (Kampala logistics hub, sesame production in Northern regions)
* **Ethiopia** (Addis coffee exchange, Yirgacheffe/Sidamo zones)
* **Rwanda** (Kigali, high-altitude specialty coffee and avocado)
* **Somalia** (Mogadishu/Kismayo, high-grade frankincense harvesting)
* **Malawi** (Lilongwe, macadamia estates and pigeon peas/sesame)
* **Mozambique** (Beira/Nacala ports, extensive sesame and cashew coastal belts)

---

## 3. Database Schema (PostgreSQL Blueprint)

The database architecture is designed with **UUID primary keys**, **multi-tenancy partitioning**, **soft deletes**, **foreign key integrity**, and **robust auditing indexes**.

```sql
-- Enable UUID and spatial extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 3.1 TENANTS (Multi-Tenancy Support)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE,
    subscription_tier VARCHAR(50) DEFAULT 'free', -- free, growth, pro, enterprise
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_tenants_domain ON tenants(domain) WHERE deleted_at IS NULL;

-- 3.2 USERS & AUTHENTICATION
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL DEFAULT 'exporter', -- admin, exporter, buyer, analyst
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;

-- 3.3 BUYER INTELLIGENCE DIRECTORY
CREATE TABLE buyers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name VARCHAR(255) NOT NULL,
    country VARCHAR(100) NOT NULL,
    website VARCHAR(255),
    product_interests VARCHAR(255)[] NOT NULL, -- list of target commodities
    import_regions VARCHAR(255)[] DEFAULT '{}',
    contact_person VARCHAR(255),
    position VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    linkedin_url VARCHAR(255),
    import_history_summary TEXT,
    estimated_annual_volume_tons NUMERIC(12, 2) DEFAULT 0.0,
    verification_status VARCHAR(50) DEFAULT 'unverified', -- unverified, vetted, premium
    source VARCHAR(100) NOT NULL, -- UN Comtrade, Eurostat, Direct Import Log, Scrapers
    lead_score INTEGER DEFAULT 50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_buyers_country_product ON buyers USING gin (product_interests);
CREATE INDEX idx_buyers_lead_score ON buyers(lead_score DESC);

-- 3.4 EXPORTER DIRECTORY (Profiles)
CREATE TABLE exporters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    country VARCHAR(100) NOT NULL,
    products_offered VARCHAR(255)[] NOT NULL,
    annual_capacity_tons NUMERIC(12,2) DEFAULT 0.0,
    warehouse_locations TEXT[],
    has_processing_plant BOOLEAN DEFAULT FALSE,
    certifications VARCHAR(255)[] DEFAULT '{}', -- Organic, Fairtrade, GlobalGAP, HACCP
    contact_phone VARCHAR(50),
    contact_email VARCHAR(255),
    verification_badge BOOLEAN DEFAULT FALSE,
    verification_documents_urls TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_exporters_tenant ON exporters(tenant_id);
CREATE INDEX idx_exporters_products ON exporters USING gin (products_offered);

-- 3.5 RFQ MARKETPLACE (Buyer Requests)
CREATE TABLE rfqs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID REFERENCES buyers(id) ON DELETE SET NULL,
    product VARCHAR(255) NOT NULL,
    quantity_tons NUMERIC(12, 2) NOT NULL,
    destination_country VARCHAR(100) NOT NULL,
    deadline DATE NOT NULL,
    specifications TEXT,
    status VARCHAR(50) DEFAULT 'active', -- active, matching, fulfilled, closed
    opportunity_rank VARCHAR(20) DEFAULT 'medium', -- high, medium, low
    opportunity_score INTEGER DEFAULT 50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_rfqs_product ON rfqs(product);
CREATE INDEX idx_rfqs_deadline ON rfqs(deadline);

-- 3.6 CRM PIPELINE & COMMISSION TRACKING
CREATE TABLE crm_deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    rfq_id UUID REFERENCES rfqs(id) ON DELETE SET NULL,
    deal_name VARCHAR(255) NOT NULL,
    stage VARCHAR(50) DEFAULT 'new_lead', -- new_lead, contacted, negotiating, contract_sent, won, lost
    contract_value_usd NUMERIC(15, 2) DEFAULT 0.0,
    commission_rate_percentage NUMERIC(5, 2) DEFAULT 2.0, -- Default 2% platform introduction commission
    commission_earned_usd NUMERIC(15, 2) GENERATED ALWAYS AS (contract_value_usd * (commission_rate_percentage / 100.0)) STORED,
    last_interaction_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_crm_deals_tenant_stage ON crm_deals(tenant_id, stage);

-- 3.7 CRM NOTES, LOGS, & TASKS
CREATE TABLE crm_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID NOT NULL REFERENCES crm_deals(id) ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL, -- note, email, call, meeting, task
    description TEXT NOT NULL,
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    due_at TIMESTAMP WITH TIME ZONE,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_activities_deal ON crm_activities(deal_id);

-- 3.8 AUDIT & SCRAPER LOGS
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action_performed VARCHAR(255) NOT NULL,
    target_table VARCHAR(100),
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE scraper_monitoring (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_name VARCHAR(100) UNIQUE NOT NULL, -- UN Comtrade, Eurostat, OpenMeteo
    last_run_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50), -- success, failed, rate_limited
    records_synced INTEGER DEFAULT 0,
    error_log TEXT
);
```

---

## 4. Data Engineering & Pipeline Architecture

To prevent "AI Slop" or fake placeholders, the platform integrates real-time pipelines and fetches live market facts via the **Gemini Search Grounding Engine** and official API systems.

### 4.1 Trade Data Ingestion Flow
1. **Source Discovery:** Automated cron triggers query UN Comtrade and Eurostat APIs on a monthly cycle.
2. **Normalizer Service:** Standardizes heterogeneous HS Codes (e.g., matching regional East African EAC codes with international standards).
3. **De-duplicator Stage:** Matches incoming shipping records via buyer website domains and company registrations using Jaro-Winkler string similarity.
4. **Enrichment Node:** Uses Google Search Grounding to discover physical addresses, websites, and verify the active registration status of importing companies.

### 4.2 Meteorological / Agrometeorological Engine
To deliver actual supply-season updates:
* **Rainfall Feed:** Fetches rainfall anomalies via CHIRPS (Climate Hazards Group InfraRed Precipitation with Station data) grids.
* **Temperature & Soil Moisture:** Polls Open-Meteo's Agro-Meteorology API to gather physical indices of agricultural zones:
  - Central Rift Valley (Ethiopia)
  - Western Highlands (Kenya)
  - Kagera/Kigoma regions (Tanzania)
* **Harvest Periods Analysis:** Automatically calculates Expected Supply Windows, predicting low-yield market trends and price swings dynamically.

---

## 5. Security & Multi-Tenancy Strategy

### 5.1 Authorization & Roles
The SaaS uses Role-Based Access Control (RBAC):
* **SaaS Tenant Administrator:** Full management of exporter profiles, billing settings, and CRM deal rules.
* **Agri-Exporter (Sales Rep):** Pipeline editing, buyer searching, and contract logging.
* **System Administrator (East Africa Agri Trade):** Approving Exporter badges, monitoring data scraping status, vetting buyer authenticity, and auditing invoices.

### 5.2 Multi-Tenancy Partitioning
All client-authored notes, leads, CRM deals, and activities are isolated by `tenant_id`. Every query issued from the frontend client-facing API contains an implicit tenant filter, ensuring cross-tenant leakage is mathematically impossible.

---

## 6. Enterprise UI Design Concept

The UI is built with a high-contrast, premium, dark-slate aesthetics framework.

### 6.1 Theme Settings
* **Slate Background:** Dark charcoal backdrop (`bg-zinc-950`) to reduce eyes-strain for trade analysts.
* **Primary Accents:** Soft Emerald Green (`text-emerald-500`) symbolizing agriculture and wealth, paired with Amber Gold (`text-amber-500`) for high-priority RFQs.
* **Clean Metrics:** Elegant "Space Grotesk" headings coupled with "JetBrains Mono" fonts for shipping weights, HS codes, pricing metrics, and confidence intervals.

### 6.2 Key Views
1. **Trade Analytics Dashboard:** Interactive line/area charts representing annual agricultural trade volumes and prices in East Africa.
2. **Buyer CRM & Matchmaker:** Structured multi-stage Kanban or table pipeline with real deal indicators and commission estimations.
3. **Supply Season Maps:** Interactive overlays illustrating soil temperatures, rainfall, and estimated crop ripeness.

---

This architectural standard will govern all upcoming code development phases.
