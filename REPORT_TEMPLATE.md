# ITUE301 Practical Examination Report — Set B

**Project Title:** MediSlot – Clinic Appointment Booking System  
**Student Name:** `[Your Full Name]`  
**Roll Number:** `[Your Roll Number]`  
**Batch:** `[Your Batch]`  
**GitHub Repository:** `https://github.com/[your-username]/itue301-exam-[roll-number]-[batch]`  
**Final Commit SHA (`git rev-parse HEAD`):** `[Paste Commit SHA After Pushing]`

---

## 1. System Architecture & Tech Stack
- **Frontend:** React 19 + Vite + React Router (`http://localhost:5173`)
- **Backend:** Node.js + Express.js (`/api/v1`) (`http://localhost:5000`)
- **Database:** MongoDB + Mongoose (`User`, `Doctor`, `Appointment`)
- **Security & Performance:** `bcrypt`, `jsonwebtoken` (1h), `node-cache` (60s TTL), `EventEmitter`

---

## 2. Task 1 & 2 — React Frontend & Lazy Loading Evidence

### Bundle Size Measurement (`npm run build`)
| State | Main JS Bundle | Raw / Gzip Size | `DoctorPanel` Chunk |
|-------|----------------|-----------------|---------------------|
| Before `React.lazy` | `index-CG53hH5W.js` | `282.30 kB` / `88.65 kB` | None |
| After `React.lazy` | `index-Bb2_IxqQ.js` | `280.03 kB` / `88.43 kB` | `DoctorPanel-DeXQF_iP.js` (`3.69 kB` / `1.46 kB`) |

### Screenshots to Insert
1. **Screenshot 1 — MyAppointmentsPage:** Appointment cards formatted in `DD/MM/YYYY`, coloured status badges, `VIDEO` tag on video bookings, and Status + Visit Type filters active.
2. **Screenshot 2 — `npm run build` Terminal Output:** Showing separate `DoctorPanel-*.js` chunk.
3. **Screenshot 3 — Chrome DevTools Network (Slow 3G):** Showing initial bundle load without `DoctorPanel` chunk and on-demand load when visiting `/doctor`.

---

## 3. Task 3 & 4 — Express API, MongoDB & Booking Business Rules

### Richardson Maturity Model Classification
MediSlot implements **Level 2**: resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`), HTTP verbs (`GET`, `POST`, `PATCH`), and semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It is not Level 3 because HATEOAS hypermedia links are not embedded in responses.

### Screenshots to Insert
4. **Screenshot 4 — Postman `POST /api/v1/appointments` (`201 Created`):** Showing generated `appointmentNo` and server-computed `fee`.
5. **Screenshot 5 — Postman Duplicate Slot (`409 Conflict`):** Showing rejection when booking the same doctor, date, and active time slot.
6. **Screenshot 6 — MongoDB Compass:** Showing saved `Appointment` document in `medislot.appointments` with midnight UTC `date`, `appointmentNo`, `fee`, and `status`.

---

## 4. Task 5 — Caching & Event-Driven Background Processing

### Postman `node-cache` Measurements (`GET /api/v1/doctors`)
| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|-------|----------------------|---------------------|
| 1 | | |
| 2 | | |
| 3 | | |
| **Average** | | |

### Screenshots to Insert
7. **Screenshot 7 — Postman `X-Cache` Headers:** `X-Cache: MISS` vs `X-Cache: HIT`.
8. **Screenshot 8 — Backend Console Logs:** Showing `[POST] [/api/v1/appointments] [201]` logged before `[REMINDER] done`.

---

## 5. Horizontal Scaling Analysis (3 Instances Behind Load Balancer)
- **Caching:** Replace per-process `node-cache` with a shared **Redis** cache so invalidation on `PATCH /doctors/:id` propagates across all 3 instances.
- **Event Processing:** Replace in-memory `EventEmitter` with a durable queue (**BullMQ / RabbitMQ**) and worker processes so reminders survive restarts and distribute across workers.
- **Slot Booking Concurrency:** Enforce atomic uniqueness in MongoDB via the compound unique partial index `unique_active_doctor_slot` (`{ doctorId: 1, date: 1, timeSlot: 1 }`, excluding `cancelled`) so concurrent requests across instances cannot double-book.
- **Stateless Services:** Keep Express instances stateless (JWT verification per request, no sticky sessions) with all shared state stored externally.

---

## How to Export This Report as `[RollNo]_SetB_Report.pdf`
1. Rename/replace placeholders (`[Your Full Name]`, `[Your Roll Number]`, `[Your Batch]`, commit SHA).
2. Capture genuine screenshots using Windows Snipping Tool (`Win + Shift + S`) following the checklist above.
3. Paste screenshots and Postman cache timings into Microsoft Word or Google Docs (or VS Code Markdown PDF) and export as `[RollNo]_SetB_Report.pdf`.
