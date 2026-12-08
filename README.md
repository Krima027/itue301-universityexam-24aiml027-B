# SwiftParcel – Courier Booking & Tracking System

> B.Tech Practical Examination Project | ITUE301 Set A

A full-stack courier management system built with React (Vite), Node.js, Express and MongoDB.

---

## Project Structure

```
swiftparcel/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx        ← lazy-loaded (separate JS chunk)
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   └── errorHandler.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── scripts/
│   │   └── seedHubs.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── README.md
└── .gitignore
```

---

## Technology Stack

| Layer        | Technology                              |
|--------------|-----------------------------------------|
| Frontend     | React 18, Vite 5, React Router v6       |
| State        | React Context API, useState, useEffect  |
| HTTP Client  | Fetch API (via services/api.js)         |
| Lazy Loading | React.lazy + Suspense                   |
| Backend      | Node.js, Express.js                     |
| Database     | MongoDB, Mongoose                       |
| Auth         | jsonwebtoken (JWT), bcrypt              |
| Caching      | node-cache (Task 5)                     |
| Events       | Node.js EventEmitter                    |
| Config       | dotenv                                  |

---

## Frontend Setup

```powershell
cd swiftparcel/frontend
npm install

# Copy environment file
copy .env.example .env
# Edit .env and set:
# VITE_API_URL=http://localhost:5000

# Start development server
npm run dev
```

Frontend runs on: **http://localhost:5173**

Production build:
```powershell
npm run build
# Output in frontend/dist/
```

---

## Backend Setup

```powershell
cd swiftparcel/backend
npm install

# Copy environment file
copy .env.example .env
# Edit .env (see Environment Variables section below)

# Start backend (development with auto-reload)
npm run dev

# OR start in production mode
npm start
```

Backend runs on: **http://localhost:5000**

---

## MongoDB Setup

1. Install [MongoDB Community Edition](https://www.mongodb.com/try/download/community)
2. Start the MongoDB service:
   ```powershell
   # Windows: start from Services or run:
   net start MongoDB
   ```
3. Set `MONGO_URI` in `backend/.env`
4. Seed initial hubs (run from `backend/` folder):
   ```powershell
   node scripts/seedHubs.js
   ```

---

## Environment Variables

### backend/.env
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/swiftparcel
JWT_SECRET=change_this_to_a_long_random_secret
```

### frontend/.env
```
VITE_API_URL=http://localhost:5000
```

> **Never commit `.env` files.** Only `.env.example` files are committed to Git.

---

## API Endpoints

All endpoints are prefixed with `/api/v1`.

| # | Method | Endpoint                   | Auth Required | Role       | Description                        |
|---|--------|----------------------------|---------------|------------|------------------------------------|
| 1 | POST   | /auth/register             | No            | –          | Register new customer              |
| 2 | POST   | /auth/login                | No            | –          | Login, returns JWT                 |
| 3 | GET    | /hubs                      | No            | –          | List all hubs (cached, 60s TTL)    |
| 4 | PATCH  | /hubs/:id                  | Yes           | agent/admin| Update hub details                 |
| 5 | POST   | /parcels                   | Yes           | customer   | Book a new parcel                  |
| 6 | GET    | /parcels/my                | Yes           | customer   | Get own parcels (newest first)     |
| 7 | PATCH  | /parcels/:id/cancel        | Yes           | customer   | Cancel a booked parcel             |
| 8 | PATCH  | /parcels/:id/status        | Yes           | agent      | Advance parcel status (flow only)  |

### Request/Response Examples

**POST /api/v1/auth/register**
```json
// Request body
{ "name": "Priya Shah", "email": "priya@example.com", "password": "secret123" }

// 201 Response
{ "success": true, "message": "Registration successful. You can now log in.",
  "customer": { "id": "...", "name": "Priya Shah", "email": "priya@example.com", "role": "customer" } }
```

**POST /api/v1/auth/login**
```json
// Request body
{ "email": "priya@example.com", "password": "secret123" }

// 200 Response
{ "success": true, "token": "eyJ...", "customer": { "id": "...", "role": "customer", ... } }
```

**POST /api/v1/parcels** *(Authorization: Bearer \<token\>)*
```json
// Request body
{ "originHubId": "...", "destinationCity": "Bangalore", "weightKg": 2.5, "serviceType": "express" }

// 201 Response
{ "success": true, "parcel": { "trackingId": "SP-202412-00001", "charge": 150, "status": "booked", ... } }
```

**Error Response Example** (duplicate email → 409):
```json
{ "success": false, "message": "Duplicate value: a record with that email already exists." }
```

**Error Response Example** (invalid status transition → 400):
```json
{ "success": false, "message": "Invalid transition: \"booked\" → \"delivered\". Allowed next status: \"in-transit\"" }
```

---

## MongoDB Schema Summary

### Customer
| Field    | Type   | Constraints                              |
|----------|--------|------------------------------------------|
| name     | String | required                                 |
| email    | String | required, unique, lowercase              |
| password | String | required, select: false (never returned) |
| phone    | String | optional                                 |
| role     | String | enum: customer/agent/admin, default: customer |

### Hub
| Field         | Type    | Constraints                         |
|---------------|---------|-------------------------------------|
| name          | String  | required                            |
| city          | String  | required                            |
| pincode       | String  | required, must match `/^\d{6}$/`    |
| isOperational | Boolean | default: true                       |

### Parcel
| Field           | Type     | Constraints                                           |
|-----------------|----------|-------------------------------------------------------|
| trackingId      | String   | required, unique (e.g. SP-202412-00001)               |
| customerId      | ObjectId | ref: Customer, required                               |
| originHubId     | ObjectId | ref: Hub, required                                    |
| destinationCity | String   | required                                              |
| weightKg        | Number   | required, min: 0.1, max: 30                           |
| serviceType     | String   | enum: standard/express, default: standard             |
| charge          | Number   | calculated by backend, min: 0                         |
| status          | String   | enum: booked/in-transit/out-for-delivery/delivered/cancelled, default: booked |

**Compound index:** `{ customerId: 1, createdAt: -1 }` — optimises "get my parcels, newest first"

---

## Charge Calculation Formula

Calculated **entirely on the backend** (never trusted from client):

```
base   = 50 + (20 × weightKg)
charge = serviceType === 'express' ? Math.round(base × 1.5) : Math.round(base)
```

Examples:
| Weight | Service  | Calculation          | Charge |
|--------|----------|----------------------|--------|
| 2 kg   | standard | 50 + 40 = 90         | ₹90    |
| 2 kg   | express  | 90 × 1.5 = 135       | ₹135   |
| 5 kg   | standard | 50 + 100 = 150       | ₹150   |
| 5 kg   | express  | 150 × 1.5 = 225      | ₹225   |

---

## Status Transition Flow

Only forward transitions are allowed (enforced by `STATUS_FLOW` array in parcelController.js):

```
booked → in-transit → out-for-delivery → delivered
```

- Backward transitions → **400 Bad Request**
- Skipped transitions → **400 Bad Request**
- Only `booked` can be cancelled → **400** otherwise
- Only the owner can cancel → **403** for other users

---

## Middleware Chain (server.js order)

```
1. requestLogger    → logs method, path, status, response time (res.on('finish'))
2. express.json()   → parses JSON request body
3. CORS headers     → allows frontend at localhost:5173
4. /api/v1/auth     → authRoutes    (register, login)
5. /api/v1/hubs     → hubRoutes     (get hubs, update hub)
6. /api/v1/parcels  → parcelRoutes  (book, my, cancel, status)
7. notFoundHandler  → 404 for unknown routes
8. globalErrorHandler → handles ValidationError, 11000, CastError, JWT errors, 500
```

---

## Database Error Handling

| Mongoose Error    | HTTP Status | Example Trigger                    |
|-------------------|-------------|------------------------------------|
| ValidationError   | 400         | weightKg below 0.1, missing name   |
| Duplicate Key 11000| 409        | Same email registered twice        |
| CastError         | 400         | Invalid MongoDB ObjectId in URL    |
| Generic error     | 500         | Unexpected server error            |

Stack traces are **never** sent to clients.

---

## Richardson Maturity Model

**This API is at Level 2.**

Level 2 means the API uses proper HTTP verbs (GET for retrieval, POST for creation, PATCH for
updates) and meaningful HTTP status codes (200, 201, 400, 401, 403, 404, 409, 500). Resources
are identified by clean URIs like `/api/v1/parcels/:id`. It does not implement Level 3 (HATEOAS)
because responses do not include hypermedia links describing next possible actions.

---

## Bundle Size Comparison (Task 2)

Measured using `npm run build` (Vite production build).

| Metric                      | Before lazy loading        | After lazy loading              |
|-----------------------------|----------------------------|---------------------------------|
| Main JS bundle size         | 178.08 kB (gzip: 57.28 kB) | 177.58 kB (gzip: 57.48 kB)      |
| AgentPanel chunk (separate) | N/A – included in main     | **2.40 kB** (gzip: 1.05 kB) ✅ |
| Total JS                    | 178.08 kB                  | 179.98 kB (split across 2 files)|

**How to verify:**
1. Run `npm run build` inside `frontend/`
2. Check `dist/assets/` — file named `AgentPanel-*.js` appears
3. DevTools → Network → Slow 3G → open `/agent` → `AgentPanel-*.js` loads only then

The AgentPanel chunk is never downloaded by customers — only when an agent opens `/agent`.

---

## Cache Performance (Task 5)

Cache implemented using `node-cache` with TTL = 60 seconds.
Cache key: `hubs:all`. Response header `X-Cache: HIT` or `X-Cache: MISS`.

**How to measure in Postman:**
1. Start backend (`npm run dev`)
2. Send `GET http://localhost:5000/api/v1/hubs` — check `X-Cache: MISS` header and note response time
3. Send 2 more GET requests → both should show `X-Cache: MISS` (or HIT if within 60s)
4. Within 60 seconds, send 3 more GET requests → all should show `X-Cache: HIT`
5. Record all 6 response times from Postman's response panel

> **Record your actual Postman measurements below and replace the – values:**

| Request # | Type | Response Time (ms) |
|-----------|------|--------------------|
| 1         | MISS | –                  |
| 2         | MISS | –                  |
| 3         | MISS | –                  |
| 4         | HIT  | –                  |
| 5         | HIT  | –                  |
| 6         | HIT  | –                  |
| **Average MISS** | | –            |
| **Average HIT**  | | –            |

HIT requests are faster because the data is served directly from Node.js in-memory cache,
completely skipping the MongoDB network round-trip and query execution.

---

## Scaling Analysis (Task 5)

### What happens with 3 backend instances behind a load balancer?

**node-cache** stores data in the memory of a single Node.js process. If three backend
instances run behind a load balancer, each instance has its own separate cache. A `PATCH
/hubs/:id` request hits one instance and invalidates only that instance's cache. The other
two instances still serve stale data from their own caches until their TTL expires. This
means different users may see different hub data depending on which instance handles their
request — a correctness problem.

**Node.js EventEmitter** is also in-process. When a parcel is booked on instance A, only
instance A emits `parcel-booked` and runs the notification listener. Instances B and C
never know about it. This breaks the guarantee that every booking triggers a notification.

**What should replace them:**

| Component | Replace with |
|-----------|-------------|
| node-cache | Redis (shared external cache, all instances read/write the same store) |
| EventEmitter | A message broker such as Redis Pub/Sub, RabbitMQ, or Apache Kafka |

This follows **stateless service design**: each backend instance holds no local state.
All shared state lives in external services (Redis, Kafka) that every instance can reach.
The instances themselves become interchangeable — any instance can handle any request
correctly, and the load balancer can route freely.

---

## Testing Instructions

```powershell
# 1. Start MongoDB
net start MongoDB

# 2. Terminal 1 — Start backend
cd swiftparcel/backend
npm run dev

# 3. Terminal 2 — Seed hubs (run once)
cd swiftparcel/backend
node scripts/seedHubs.js

# 4. Terminal 3 — Start frontend
cd swiftparcel/frontend
npm run dev

# 5. Open browser
# http://localhost:5173
```

**Postman testing order:**
1. `POST /api/v1/auth/register` → create customer
2. `POST /api/v1/auth/login` → copy token
3. `GET /api/v1/hubs` → list hubs, copy an operational hub `_id`
4. `POST /api/v1/parcels` → book parcel using hub `_id` and token
5. `GET /api/v1/parcels/my` → verify parcel appears
6. `PATCH /api/v1/parcels/:id/cancel` → cancel it
7. Register/create an agent account manually in MongoDB Compass, then:
8. `PATCH /api/v1/parcels/:id/status` → update status with agent token

---

*Last updated: Task 5 complete — all tasks implemented*
