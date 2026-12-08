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
│   │   │   └── AgentPanel.jsx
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
│   ├── config/db.js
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
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── scripts/seedHubs.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── README.md
└── .gitignore
```

---

## Technology Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| Frontend     | React 18, Vite, React Router v6   |
| State        | React Context API, useState       |
| HTTP Client  | fetch API / Axios                 |
| Backend      | Node.js, Express.js               |
| Database     | MongoDB, Mongoose                 |
| Auth         | JWT (jsonwebtoken), bcrypt        |
| Caching      | node-cache                        |
| Events       | Node.js EventEmitter              |
| Config       | dotenv                            |

---

## Frontend Setup

```powershell
cd swiftparcel/frontend
npm install

# Copy and edit environment file
copy .env.example .env
# Set VITE_API_URL=http://localhost:5000

# Start development server
npm run dev
```

Frontend runs on: http://localhost:5173

---

## Backend Setup

```powershell
cd swiftparcel/backend
npm install

# Copy and edit environment file
copy .env.example .env
# Set PORT, MONGO_URI, JWT_SECRET

# Start backend
npm run dev
```

Backend runs on: http://localhost:5000

---

## MongoDB Setup

1. Install MongoDB Community Edition (https://www.mongodb.com/try/download/community)
2. Start MongoDB service
3. Set MONGO_URI in backend/.env
4. Seed initial hubs: `node scripts/seedHubs.js` (from backend/ folder)

---

## Environment Variables

### backend/.env
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/swiftparcel
JWT_SECRET=your_super_secret_jwt_key_here
```

### frontend/.env
```
VITE_API_URL=http://localhost:5000
```

---

## API Endpoints

| # | Method | Endpoint                        | Auth     | Description              |
|---|--------|---------------------------------|----------|--------------------------|
| 1 | POST   | /api/v1/auth/register           | None     | Register a new customer  |
| 2 | POST   | /api/v1/auth/login              | None     | Login and get JWT        |
| 3 | GET    | /api/v1/hubs                    | None     | List all hubs (cached)   |
| 4 | PATCH  | /api/v1/hubs/:id                | Agent    | Update hub details       |
| 5 | POST   | /api/v1/parcels                 | Customer | Book a new parcel        |
| 6 | GET    | /api/v1/parcels/my              | Customer | Get my parcels           |
| 7 | PATCH  | /api/v1/parcels/:id/cancel      | Customer | Cancel a booked parcel   |
| 8 | PATCH  | /api/v1/parcels/:id/status      | Agent    | Update parcel status     |

---

## Richardson Maturity Model

**Level: 2 – HTTP Verbs**

This API uses meaningful HTTP methods (GET, POST, PATCH) and appropriate status codes
(200, 201, 400, 401, 403, 404, 409, 500). Resources are identified by URIs. It does not
implement HATEOAS hypermedia links, which would be required for Level 3.

---

## Bundle Size Comparison (Task 2)

Measured using `npm run build` (Vite production build).

| Metric                          | Before lazy loading | After lazy loading |
|---------------------------------|---------------------|--------------------|
| Main JS bundle size             | 178.08 kB (gzip: 57.28 kB) | 177.58 kB (gzip: 57.48 kB) |
| AgentPanel chunk (separate)     | N/A – included in main     | **2.40 kB** (gzip: 1.05 kB) ✅ |
| Total JS                        | 178.08 kB           | 177.58 + 2.40 = 179.98 kB  |

**How to verify the separate chunk:**
1. Run `npm run build` inside `frontend/`
2. Check `dist/assets/` — you will see a file named `AgentPanel-*.js`
3. In browser DevTools → Network tab → set throttle to Slow 3G → navigate to `/agent`
4. The `AgentPanel-*.js` file only appears in the Network requests when `/agent` is opened

**Why lazy loading helps:**
The AgentPanel chunk (2.40 kB) is not downloaded until a user navigates to `/agent`.
Regular customers never download this code at all, keeping their initial page load faster.

---

## Cache Performance (Task 5)

> To be measured after Task 5 implementation.

| Request # | Type | Response Time (ms) |
|-----------|------|--------------------|
| 1         | MISS | –                  |
| 2         | MISS | –                  |
| 3         | MISS | –                  |
| 4         | HIT  | –                  |
| 5         | HIT  | –                  |
| 6         | HIT  | –                  |
| **Average MISS** | | – |
| **Average HIT**  | | – |

*HIT requests are faster because data is served from in-memory cache (no MongoDB query).*

---

## Scaling Analysis (Task 5)

> To be completed after Task 5 implementation.

---

## Testing Instructions

1. Start MongoDB
2. Start backend: `cd backend && npm run dev`
3. Seed hubs: `node scripts/seedHubs.js`
4. Start frontend: `cd frontend && npm run dev`
5. Open http://localhost:5173
6. Register a customer account
7. Log in and book a parcel
8. Use Postman to test all 8 API endpoints

---

*Last updated: Task 1 complete*
