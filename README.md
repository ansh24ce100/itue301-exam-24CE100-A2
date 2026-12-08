# SwiftParcel Courier Booking & Tracking System

**Course:** ITUE301: Advanced Web Development Frameworks (Set A)  
**Repository:** `itue301-exam-24CE100-A2`  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

---

## 1. MongoDB Setup Steps

1. Start your local MongoDB server (MongoDB Community Server on `mongodb://127.0.0.1:27017`) or open **MongoDB Compass** and connect to `mongodb://127.0.0.1:27017`.
2. Create `backend/.env` based on `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_jwt_secret_here
   ```
3. Seed the initial 3 hubs (including 1 non-operational hub) and the delivery agent account (`agent@swiftparcel.com` / `agent123`):
   ```powershell
   cd backend
   node seed.js
   ```

---

## 2. Backend Run Instructions

```powershell
cd backend
npm install
npm start
```
*(Or run `node server.js` directly.)*  
The Express API runs on `http://localhost:5000` with endpoints prefixed under `/api/v1/`.

---

## 3. Frontend Run Instructions

1. Ensure `frontend/.env` exists (see `frontend/.env.example`):
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.
   - Demo customer: `ansh@swiftparcel.com` / `password123` (or register a new account)
   - Demo agent: `agent@swiftparcel.com` / `agent123`

---

## 4. Task 2: Lazy Loading & Bundle Size Measurement

Measured with `npm run build` (`vite build`) before and after switching `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk |
| :--- | :--- | :--- |
| Before `React.lazy` (eager import) | `272.69 kB` (gzip: `85.85 kB`) | None |
| After `React.lazy` + `Suspense` | `272.52 kB` (gzip: `86.22 kB`) | `AgentPanel-BjzpUFmk.js` (`2.08 kB`, gzip: `1.00 kB`) |

---

## 5. Task 3: Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model because it organizes endpoints around distinct resource URIs (`/api/v1/auth/...`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not reach Level 3 because responses do not embed HATEOAS hypermedia navigation links.

---

## 6. Task 5(b): Cache Response-Time Evidence (`GET /api/v1/hubs`)

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| Run 1 | 8.09 ms | 1.87 ms |
| Run 2 | 4.04 ms | 1.90 ms |
| Run 3 | 4.34 ms | 1.30 ms |
| **Average** | **5.49 ms** | **1.69 ms** |

**Interpretation:** Cached (`HIT`) responses are roughly **3.2× faster** on average (`1.69 ms` vs `5.49 ms`) because `node-cache` serves the hubs list directly from server RAM without opening a MongoDB query round-trip.

---

## 7. Task 5(d): Horizontal Scaling Analysis (3 Instances Behind a Load Balancer)

With 3 backend instances behind a load balancer, an in-memory `node-cache` belongs only to one instance's RAM, so invalidating the cache during `PATCH /api/v1/hubs/:id` on one instance leaves stale hub data cached on the other two instances. Likewise, an in-process `EventEmitter` keeps notification jobs only inside a single Node.js process; if that process crashes or restarts before the 2-second task finishes, the event is permanently lost and cannot be retried by sibling instances. Under **stateless service design**, backend instances must not hold local shared state or unpersisted background jobs, so we should replace `node-cache` with a centralized distributed cache like **Redis** and replace the in-process `EventEmitter` with a persistent message broker/job queue like **BullMQ (Redis)** or **RabbitMQ**.
