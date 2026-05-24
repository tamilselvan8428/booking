# Smart Offer Slot Booking System

A full-stack, responsive booking and campaign management web application built for service-based businesses (gyms, restaurants, salons, clinics, turfs, etc.). Businesses can create limited-time promotional offers, allocate specific seat capacity slots, track customer reservations in real-time, and analyze conversion metrics. Customers can discover, sort, filter, and book available deals instantly with check-in receipts.

---

## 🚀 Key Features
* **Admin Portal & Dashboard:** Real-time analytics, utilization gauges, revenue tracking, timeseries intake charts, and recent reservations rosters.
* **Campaign & Slot Manager:** Full CRUD for campaigns (offer title, discount percentage, category, active periods, terms) and custom slot frames (date, start/end hours, seat capacity). Enforces business rules (offer price < original price).
* **Public Offers Catalog:** Searchable list of active campaigns with filtering by category, date, price, and availability. Features automatic expiry triggers and live countdown clocks.
* **Seat Capacity & Booking Validations:** Real-time lock checks to prevent overbooking, expiration blocks, and maximum campaign booking limits per phone number.
* **Simulated Dispatch Alerts:** Detailed SMS, Email, and WhatsApp logs created upon successful bookings and cancellations (viewable in Admin).
* **Check-In QR Code:** Auto-generates check-in QR codes on digital receipts for swift verification.
* **Light / Dark Mode:** Sleek transitions persisting theme selections in local storage.
* **CSV Reporting Exporter:** Download entire booking rosters directly to spreadsheets.

---

## 🛠️ Technology Stack
* **Frontend:** React 19, TypeScript, Tailwind CSS v4, Axios, React Router, Recharts, Lucide Icons.
* **Backend:** Node.js, Express.js (JavaScript REST API), PG (PostgreSQL client), BCrypt.js (Password security), JSONWebToken (JWT).
* **Database:** PostgreSQL 16.
* **API Documentation:** Swagger UI (OpenAPI 3.0.0).

---

## 🔑 Default Credentials
* **Admin Email:** `admin@smartoffer.com`
* **Admin Password:** `Admin@123`

---

## 📦 Getting Started & Setup

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **PostgreSQL** (v16 or higher)

---

### Step 1: Database Setup
1. Ensure your PostgreSQL service is running.
2. Connect to your database engine and create a database named `smart_offer_booking`:
   ```sql
   CREATE DATABASE smart_offer_booking;
   ```
3. Initialize the schema by executing the schema script against the created database:
   ```bash
   psql -U postgres -d smart_offer_booking -f Backend/schema.sql
   ```

---

### Step 2: Backend Setup
1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up the environment variables in a `.env` file (see `.env.example` as a template):
   ```env
   PORT=5000
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/smart_offer_booking
   JWT_SECRET=super_secret_key_123_smart_offer_booking_system
   ```
4. Seed the database with default Admin accounts and mock campaigns:
   ```bash
   node seed.js
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   * The API server will start on `http://localhost:5000`.
   * Interactive Swagger docs are accessible at `http://localhost:5000/api-docs`.

---

### Step 3: Frontend Setup
1. Navigate to the `Frontend` directory:
   ```bash
   cd Frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   * Open `http://localhost:5173` in your browser to access the application catalog!
