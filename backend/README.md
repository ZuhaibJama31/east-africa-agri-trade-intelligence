# East Africa Agri Trade Intelligence — Laravel 12 & PostgreSQL Local Setup Manual

This directory contains the production-grade **Laravel 12 (PHP 8.4)** backend system for your private agricultural brokerage. It replaces all third-party Firebase dependencies with a high-performance, self-hosted relational schema running on **PostgreSQL** with **Redis** caching and **Sanctum** API token guard.

---

## Technical Stack
- **Framework**: Laravel 12.x
- **Runtime**: PHP 8.4+
- **Database**: PostgreSQL 15+
- **Cache & Queue**: Redis 6.2+
- **Security**: Laravel Sanctum (Stateful tokens), Password Hashing (Bcrypt), Database Audit Log.

---

## Database Schema (PostgreSQL)
The migration file (`database/migrations/2026_01_01_000001_create_agri_trade_schema.php`) will automatically provision the following tables:
1. `users` — Store secure Admin credentials.
2. `buyers` — Store buyer directories, contact cards, whatsapp, and sourcing requirements.
3. `suppliers` — Store agribusiness exporters, capacities, and compliance certifications.
4. `products` — Catalogue crop categories and HS Codes.
5. `leads` — Sourcing opportunities connected to prospective buyers.
6. `deals` — Track signed introductions, trade contract values, and commissions.
7. `commission_trackings` — Track partial and completed brokerage fee payouts.
8. `documents` — Manage NCNDA agreements, invoices, and certificates.
9. `notes_and_activities` — Log phone calls, meetings, sample dispatches (CRM).
10. `trade_records` — Cache global trade volumes (UN Comtrade & Eurostat).
11. `weather_records` — Cache agrometeorological projections (Open-Meteo & CHIRPS).
12. `production_records` — Cache national crop statistics (FAOSTAT).
13. `satellite_records` — Cache NDVI crop imagery metrics (Copernicus Sentinel).
14. `platform_audit_logs` — Automated safety audit log tracking.

---

## Local Environment Installation & Setup

### Step 1: Install Runtimes (PHP 8.4 & PostgreSQL)

#### For macOS (via Homebrew):
```bash
brew update
brew install php@8.4 postgresql@15 redis
brew services start postgresql@15
brew services start redis
```

#### For Windows (via XAMPP / Laragon / PostgreSQL Installer):
1. Download PHP 8.4 from [PHP.net](https://windows.php.net/download/).
2. Download PostgreSQL from [EnterpriseDB](https://www.enterprisedb.com/downloads/postgres-postgresql-downloads).
3. Download Redis for Windows from GitHub or use Memurai.

#### For Ubuntu/Debian:
```bash
sudo apt update
sudo apt install -y php8.4 php8.4-cli php8.4-pgsql php8.4-xml php8.4-curl php8.4-mbstring php8.4-redis redis-server postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl start redis-server
```

---

### Step 2: Create local PostgreSQL Database

Log into your local PostgreSQL console and create a dedicated database for the platform:
```sql
-- Connect to Postgres CLI
psql -U postgres

-- Create database
CREATE DATABASE ea_agri_trade;

-- Exit console
\q
```

---

### Step 3: Initialize Laravel Project

1. Open your terminal in the `/backend` directory.
2. Copy the environment configuration file:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and fill in your local database and Redis credentials:
   ```env
   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=ea_agri_trade
   DB_USERNAME=postgres
   DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE
   ```
4. Install all composer dependencies:
   ```bash
   composer install
   ```
5. Generate your secure application encryption key:
   ```bash
   php artisan key:generate
   ```

---

### Step 4: Run Migrations
Run the migrations to build your tables and relationships into PostgreSQL:
```bash
php artisan migrate
```
*Note: If the database is empty, the REST APIs and dashboard calculations will safely return empty sets with a `No records found` response, conforming strictly to the data rule.*

---

### Step 5: Seed the Admin Account (Me)
Since there is only **one admin user** (you), run the following command to securely create your credentials inside the local database:

```bash
php artisan tinker
```
In the interactive shell, create your account:
```php
\App\Models\User::create([
    'name' => 'Broker Admin',
    'email' => 'techwarsame@gmail.com',
    'password' => Hash::make('YOUR_SECURE_PASSWORD_HERE'),
]);
```
Press `Ctrl+C` to exit.

---

### Step 6: Start Laravel Development Server
Start the local server. It will bind to port `8000`:
```bash
php artisan serve
```
Your backend APIs will be served locally at `http://127.0.0.1:8000/api/`.

---

## Running Background Sync Jobs (Data Integration Layer)
To test the real-world agricultural API integrations (UN Comtrade, Copernicus NDVI, FAOSTAT, and Open-Meteo) on your local machine:

1. **Trigger Immediate Sync** (via Tinker):
   ```bash
   php artisan tinker
   ```
   ```php
   // Sync Kenya Avocado Export Data from UN Comtrade
   (new \App\Services\DataSources\ComtradeService)->syncTradeData('404', '202601', 'X', '080440');

   // Sync Mombasa Port Weather Forecast
   (new \App\Services\DataSources\WeatherService)->syncLocationWeather('Mombasa Port Hub', -4.0435, 39.6682);
   ```

2. **Run Scheduled Queue Daemon**:
   ```bash
   php artisan schedule:work
   ```
   This simulates the production cron runner and keeps the scheduler active.

---

## Connecting the React Frontend on Localhost
To point your React/Vite frontend to your local Laravel server:
1. Create a `.env` file in your React frontend directory (or modify the main `.env` if bundling):
   ```env
   VITE_API_URL=http://localhost:8000/api
   ```
2. Any API call inside `App.tsx` will fetch from `VITE_API_URL` instead of proxying through the Express dev server.
