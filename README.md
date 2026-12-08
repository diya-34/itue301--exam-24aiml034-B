# MediSlot — Clinic Appointment Booking System

MediSlot is a full-stack MERN (MongoDB, Express.js, React, Node.js) clinic appointment booking application built for the ITUE301 Set B practical specification. It supports patient registration and authentication, doctor discovery with in-memory caching, server-validated appointment booking with atomic double-booking prevention, asynchronous reminder notifications, role-based access control, and lazy-loaded doctor tools.

---

## Features

- **JWT Authentication & RBAC**: `bcrypt` password hashing, 1-hour JWT tokens (`{ id, role }`), forced `patient` role on public registration, and route/endpoint protection for `patient` and `doctor` roles.
- **Doctor Directory & Caching**: Public `GET /api/v1/doctors` endpoint backed by `node-cache` (`stdTTL: 60` seconds, key `doctors:all`) returning `X-Cache: MISS` / `X-Cache: HIT` headers, invalidated automatically on `PATCH /api/v1/doctors/:id`.
- **Appointment Booking & Server-Side Rules**:
  - Validates doctor availability, non-past midnight-UTC dates, allowed 30-minute morning slots (`09:00`–`12:30`), and visit types (`in-person` / `video`).
  - Computes fee exclusively on the server (`in-person`: 100% `consultationFee`, `video`: `Math.round(consultationFee * 0.8)`).
  - Prevents double-booking via both pre-check and an atomic MongoDB compound unique partial index (`unique_active_doctor_slot`) excluding `cancelled` records, allowing cancelled slots to be rebooked.
- **Forward-Only Consultation Workflow**: Doctors advance status strictly in order: `booked -> checked-in -> in-consultation -> completed`.
- **Event-Driven Asynchronous Reminders**: Custom `EventEmitter` emits `appointment-booked` after saving, triggering a non-blocking 2-second simulated SMS reminder listener so HTTP `201` returns immediately.
- **Lazy-Loaded React UI**: React + Vite + React Router SPA with `AuthContext`, `ProtectedRoute`, presentational `AppointmentCard`, live fee calculation during render, client-side dual filtering, and `React.lazy` code splitting for `DoctorPanel`.

---

## Tech Stack

- **Frontend**: React 19, Vite 6, React Router DOM 7
- **Backend**: Node.js, Express.js 4, Mongoose 8, bcrypt, jsonwebtoken, node-cache, cors, dotenv
- **Database**: MongoDB (Local Community Server or MongoDB Atlas)

---

## Folder Structure

```text
MediSlot/
├── .env.example
├── .gitignore
├── MediSlot.postman_collection.json
├── README.md
├── REPORT_TEMPLATE.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── app.js
│   ├── seed.js
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   └── utils/
│       └── dateUtils.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        └── services/
            └── api.js
```

---

## Prerequisites

- **Node.js** v18+ (tested on Node.js v26.5.0 / npm 11.17.0)
- **MongoDB** Local Community Server 7/8+ (or a free **MongoDB Atlas** cluster)
- **Git** & **Postman** (or `curl`) & **Google Chrome**

---

## MongoDB Setup (Local & Atlas)

### Option A: Local MongoDB (Windows)
1. Install MongoDB Community Server and ensure the MongoDB Windows service is running (or start manually):
   ```powershell
   mongod --dbpath C:\data\db --port 27017
   ```
2. Set `MONGO_URI=mongodb://127.0.0.1:27017/medislot` in `backend/.env`.

### Option B: MongoDB Atlas (Cloud)
1. Create a free M0 cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. Create a database user and allow your IP address under **Network Access**.
3. Copy your SRV connection string and set it in `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/medislot?retryWrites=true&w=majority
   ```

---

## Environment Setup

1. Create `backend/.env` from `backend/.env.example`:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
   Edit `backend/.env` and set a strong `JWT_SECRET` (never commit `.env`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_strong_secret_key_here
   JWT_EXPIRES_IN=1h
   CLIENT_URL=http://localhost:5173
   ```

2. Create `frontend/.env` from `frontend/.env.example`:
   ```powershell
   Copy-Item frontend\.env.example frontend\.env
   ```
   Verify `frontend/.env` contains:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```

---

## Windows PowerShell Installation, Seed & Run Commands

### 1. Install Dependencies
```powershell
cd backend
npm install
cd ..\frontend
npm install
cd ..
```

### 2. Seed Sample Doctors & Doctor Login
```powershell
cd backend
npm run seed
```
This inserts 4 sample doctors (3 available + 1 unavailable: `Dr. Kavita Sharma`) and creates a sample doctor account for testing (`doctor@medislot.com` / `Doctor@123`).

### 3. Run Backend (`http://localhost:5000`)
```powershell
cd backend
npm start
```

### 4. Run Frontend (`http://localhost:5173`) — in a second PowerShell window
```powershell
cd frontend
npm run dev
```

---

## Eight API Endpoints

Base URL: `http://localhost:5000/api/v1`

| # | Method | Endpoint | Access | Description |
|---|--------|----------|--------|-------------|
| 1 | `POST` | `/auth/register` | Public | Register a new user; password hashed with bcrypt; `role` forced to `patient` |
| 2 | `POST` | `/auth/login` | Public | Verify credentials and return 1h JWT (`{ id, role }`) without password hash |
| 3 | `GET` | `/doctors` | Public | List all doctors with fees; cached 60s (`X-Cache: MISS` / `HIT`) |
| 4 | `PATCH` | `/doctors/:id` | Doctor only | Update `isAvailable` boolean and invalidate `doctors:all` cache |
| 5 | `POST` | `/appointments` | Patient only | Validate input, check doctor availability & active slot, compute fee, save & emit event |
| 6 | `GET` | `/appointments/my` | Patient only | Return caller's appointments sorted newest date first with doctor `name` & `specialization` |
| 7 | `PATCH` | `/appointments/:id/cancel` | Owner only | Cancel a `booked` appointment owned by `req.user.id` (`403` if non-owner) |
| 8 | `PATCH` | `/appointments/:id/status` | Doctor only | Advance status strictly forward: `booked -> checked-in -> in-consultation -> completed` |

### Role Permissions Matrix

| Action / Route | Unauthenticated | `patient` | `doctor` |
|----------------|-----------------|-----------|----------|
| `POST /auth/register`, `POST /auth/login`, `GET /doctors` | Allowed | Allowed | Allowed |
| `POST /appointments`, `GET /appointments/my` | `401` | Allowed | `403` |
| `PATCH /appointments/:id/cancel` | `401` | Owner only (`403` otherwise) | `403` (unless owner) |
| `PATCH /doctors/:id`, `PATCH /appointments/:id/status` | `401` | `403` | Allowed |
| React `/book`, `/my-appointments` | Redirects to `/` | Allowed | Allowed |
| React `/doctor` | Redirects to `/` | Redirects to `/my-appointments` | Allowed |

---

## Booking, Fee & Concurrency Rules

- **Fee Calculation (Server-Authoritative)**:
  - `in-person`: `consultationFee` (100%)
  - `video`: `Math.round(consultationFee * 0.8)` (80% rounded to nearest rupee)
  - Any `fee` field supplied by the client in `POST /api/v1/appointments` is ignored.
- **Date Normalization**: Dates are normalized to midnight UTC (`YYYY-MM-DDT00:00:00.000Z`) via `normalizeToMidnightUTC` in `backend/utils/dateUtils.js` and the Mongoose `Appointment.date` setter.
- **Concurrency Limitation & Atomic Solution**:
  - *Limitation*: Checking `Appointment.findOne(...)` in application code before `Appointment.create(...)` has a Time-of-Check to Time-of-Use (TOCTOU) race condition if two patients submit the same doctor, date, and slot simultaneously.
  - *Solution*: `Appointment` defines a MongoDB compound unique partial index on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] } }`. Cancelled records are excluded from the index so cancelled slots can be rebooked, while concurrent active inserts are atomically rejected by MongoDB with error code `11000`, mapped to HTTP `409 Conflict` by `errorHandler.js`.

---

## Richardson Maturity Model Answer

MediSlot's REST API is at **Richardson Maturity Model Level 2**:
- **Level 1 (Resources)** is achieved by modeling distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`).
- **Level 2 (HTTP Verbs & Status Codes)** is achieved by using appropriate HTTP methods (`GET`, `POST`, `PATCH`) and meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
- **Not Level 3** because **HATEOAS** (Hypermedia As The Engine Of Application State — embedding navigable `_links` / next-action hypermedia controls inside JSON responses) is not implemented.

---

## Performance Evidence: Lazy Loading Bundle Sizes (Task 1 / Phase 5)

Measured directly from `npm run build` (`vite build`) in `frontend/`:

| Build Configuration | Main JS Chunk | Main JS Size (Raw / Gzip) | Separate `DoctorPanel` Chunk |
|---------------------|---------------|---------------------------|------------------------------|
| **Before Lazy Loading** (static import) | `dist/assets/index-CG53hH5W.js` | `282.30 kB` / `88.65 kB` | None (bundled in main chunk) |
| **After Lazy Loading** (`React.lazy` + `Suspense`) | `dist/assets/index-Bb2_IxqQ.js` | `280.03 kB` / `88.43 kB` | `dist/assets/DoctorPanel-DeXQF_iP.js` (`3.69 kB` / `1.46 kB` gzip) |

### Chrome DevTools Slow 3G Verification Steps
1. Build and preview (or run dev server) and open `http://localhost:5173` in Chrome.
2. Open **DevTools -> Network**, check **Disable cache**, and change throttling from *No throttling* to **Slow 3G**.
3. Reload `/` or `/book` as a patient and filter by **JS**: verify `DoctorPanel-*.js` is **absent** from initial network requests.
4. Log in as a doctor (`doctor@medislot.com` / `Doctor@123`) and navigate to `/doctor`: verify `DoctorPanel-*.js` is fetched on demand while `<Suspense fallback="Loading doctor tools…">` briefly renders.

---

## Caching Performance Evidence (Task 5 / Phase 6)

`GET /api/v1/doctors` caches the MongoDB query in `node-cache` (`stdTTL: 60`, key `doctors:all`).

### How to Collect Genuine Postman Measurements
1. Restart the backend (`npm start`) so `node-cache` starts cold.
2. In Postman, send `GET http://localhost:5000/api/v1/doctors` -> verify response header `X-Cache: MISS` and record response time (**MISS 1**).
3. Immediately send `GET http://localhost:5000/api/v1/doctors` again -> verify `X-Cache: HIT` and record response time (**HIT 1**).
4. Invalidate cache by sending `PATCH http://localhost:5000/api/v1/doctors/<doctorId>` with a doctor JWT and `{"isAvailable": true}` (or wait 60s for TTL expiry), then repeat for **MISS 2 / HIT 2** and **MISS 3 / HIT 3**.

| Run | `X-Cache: MISS` Time (ms) | `X-Cache: HIT` Time (ms) |
|-----|---------------------------|--------------------------|
| Run 1 | *(measure in Postman)* | *(measure in Postman)* |
| Run 2 | *(measure in Postman)* | *(measure in Postman)* |
| Run 3 | *(measure in Postman)* | *(measure in Postman)* |
| **Average** | *(compute average)* | *(compute average)* |

**Why the difference occurs**: `MISS` requests execute a network/driver round-trip to MongoDB (`Doctor.find().sort().lean()`), whereas `HIT` requests read the already-serialized JavaScript array directly from RAM inside the Node.js process (`node-cache`), eliminating database I/O and query execution overhead.

---

## Event-Driven Background Processing Evidence (Phase 7)

1. Watch the backend PowerShell terminal while sending `POST /api/v1/appointments`.
2. Observe that `requestLogger` prints `[POST] [/api/v1/appointments] [201] [<ms>]` immediately after `[REMINDER] start`, while `[REMINDER] done` prints ~2000 ms later.
3. **Why asynchronous?** Sending an SMS or email relies on external third-party I/O. Keeping it off the HTTP request/response critical path keeps API latency low (~10–25 ms instead of 2000+ ms) and isolates failures inside the listener's `try/catch` block so a notification error never fails a booked appointment or crashes the server.

---

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

If MediSlot scales horizontally to **3 Node.js instances** behind a load balancer:
1. **In-Memory Cache (`node-cache`)**: Each instance holds its own isolated memory. Invalidating `doctors:all` via `PATCH /doctors/:id` on Instance 1 leaves Instances 2 and 3 serving stale doctor data until their 60s TTL expires. **Solution**: Replace `node-cache` with a shared **Redis** cluster and issue `DEL doctors:all` on a central cache (or Redis Pub/Sub invalidation).
2. **In-Process `EventEmitter`**: Events emitted on Instance 1 exist only inside that process's memory—if Instance 1 restarts before the 2-second reminder finishes, the job is lost, and load cannot be balanced across dedicated workers. **Solution**: Push booking jobs onto a durable shared message broker/queue such as **Redis-backed BullMQ** or **RabbitMQ**, consumed by separate worker processes.
3. **Slot Booking Race Conditions**: Application-level `findOne()` checks across 3 separate processes can all pass simultaneously before any write commits. **Solution**: Enforce database-level atomicity via MongoDB's unique partial index (`unique_active_doctor_slot`) and/or multi-document ACID transactions.
4. **Stateless Services & Shared External State**: Application servers must remain stateless (no sticky sessions, JWT verified independently on any instance, no local-only cache or queue state), while all mutable shared state (documents, cache, job queues) lives in external shared services (MongoDB, Redis, message broker) so any load-balanced instance can serve any request identically.

---

## GitHub Submission Commands

Replace `[roll-number]` and `[batch]` with your actual university roll number and batch:

```powershell
git init
git add .
git status   # Verify .env and node_modules are NOT staged
git commit -m "Complete MediSlot Set B MERN clinic appointment booking system"
git branch -M main
git remote add origin https://github.com/<your-username>/itue301-exam-[roll-number]-[batch].git
git push -u origin main
git rev-parse HEAD
```

---

## Required Screenshot Checklist (For `[RollNo]_SetB_Report.pdf`)

1. **MyAppointmentsPage**: Rendered appointment cards (`DD/MM/YYYY`, status badges, `VIDEO` tag) with both Status and Visit Type filters active.
2. **Postman `POST /api/v1/appointments` (201)**: Request body, Bearer token, and `201 Created` JSON response with generated `appointmentNo` and server-computed `fee`.
3. **Postman Duplicate Slot (409)**: Re-submitting the same doctor, date, and active time slot returning `409 Conflict`.
4. **Vite Build Output**: Terminal screenshot of `npm run build` showing main JS chunk and separate `DoctorPanel-*.js` chunk.
5. **Chrome DevTools Network (Slow 3G)**: Initial load showing `DoctorPanel-*.js` absent, followed by on-demand download when navigating to `/doctor`.
6. **Postman `X-Cache` Headers**: Response headers showing `X-Cache: MISS` on first `GET /api/v1/doctors` and `X-Cache: HIT` on repeat request.
7. **Backend Terminal Logs**: `requestLogger` `[POST] [/api/v1/appointments] [201]` printed *before* `[REMINDER] done`.
8. **MongoDB Compass**: Saved `Appointment` document in `medislot.appointments` showing `appointmentNo`, midnight UTC `date`, `fee`, and `status`.

---

## Viva Quick Reference

- **Why `select: false` on `User.password`?** Prevents Mongoose from accidentally returning password hashes in `find()`/`findOne()` queries unless explicitly requested with `.select('+password')` during login.
- **Why compute `fee` on the server?** Never trust client-supplied prices; clients can tamper with request payloads in Postman or DevTools.
- **Why `partialFilterExpression` instead of a plain unique index?** A plain unique index on `{ doctorId, date, timeSlot }` would block rebooking even after an appointment is cancelled. Excluding `cancelled` lets cancelled slots open back up atomically.
- **Why `React.lazy` + `Suspense` for `DoctorPanel`?** Patients never visit `/doctor`, so splitting it into a separate chunk reduces the initial JS downloaded by patients.
- **Why `res.on('finish')` in `requestLogger`?** `next()` passes control before the route handler runs; `finish` fires only after the status code is finalized and headers/body are sent, giving accurate status and response time.
