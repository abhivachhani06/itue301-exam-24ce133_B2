# SwiftParcel — Courier Booking & Tracking System

**ITUE301: Advanced Web Development Frameworks | Set A (CHARUSAT)**

SwiftParcel is a full-stack courier booking, tracking, and operations platform built for regional parcel logistics. Customers can register, log in, book parcels with live price estimation, track parcel statuses, and cancel eligible bookings. Delivery agents can advance parcel delivery statuses sequentially and manage regional hub availability.

---

## Technology Stack

- **Frontend:** React.js (Vite), JavaScript, React Router DOM (`react-router-dom`), React Hooks (`useState`, `useEffect`, `useContext`), Context API, CSS
- **Backend:** Node.js, Express.js, REST API, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`
- **Database:** MongoDB, Mongoose

---

## Features

- **Customer Authentication:** Secure registration (`bcrypt` password hashing, fixed `customer` role) and JWT login (1-hour expiry).
- **Parcel Booking:** Origin hub selection (non-operational hubs disabled), live render-derived charge estimation (`₹50 + ₹20 × weightKg`, `× 1.5` for Express, rounded to nearest rupee), and authoritative server-side charge calculation + unique tracking ID generation.
- **Parcel Tracking & Cancellation:** Customer parcel dashboard with client-side status filtering (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`) and state-updated cancellation for `booked` parcels.
- **Lazy-Loaded Agent Panel:** Code-split with `React.lazy()` and `Suspense` (`Loading agent tools…`), restricted to users with role `agent`. Supports sequential parcel status progression and hub operational toggling.
- **Middleware Pipeline:** Global request logger (`[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`), JWT `authGuard`, role-based `authorize(...roles)`, `validateParcel`, structured `404` handler, and centralized Mongoose error handler.
- **Performance & Async Processing:** 60-second in-memory caching for `GET /api/v1/hubs` (`X-Cache: HIT` / `MISS` with invalidation on `PATCH /api/v1/hubs/:id`) and non-blocking `EventEmitter` SMS notification simulation (`2000 ms` delay) on parcel booking.

---

## Folder Structure

```text
AWDF_EXAM/
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB connection setup
│   ├── controllers/
│   │   ├── authController.js          # Register & login logic
│   │   ├── hubController.js           # Hub listing (node-cache) & toggle
│   │   └── parcelController.js        # Booking, listing, cancel, status progression
│   ├── events/
│   │   └── parcelEvents.js            # Shared custom EventEmitter instance
│   ├── listeners/
│   │   └── notificationListener.js    # Async parcel-booked SMS listener
│   ├── middleware/
│   │   ├── authGuard.js               # JWT verification middleware
│   │   ├── authorize.js               # Role-based authorization middleware
│   │   ├── errorHandler.js            # Global error mapper (400/409/500)
│   │   ├── notFound.js                # 404 JSON handler
│   │   ├── requestLogger.js           # Global request logger using res.on('finish')
│   │   └── validateParcel.js          # Pre-DB POST /parcels body validator
│   ├── models/
│   │   ├── Customer.js                # Customer schema
│   │   ├── Hub.js                     # Hub schema
│   │   └── Parcel.js                  # Parcel schema + compound index
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── seed/
│   │   └── seedHubs.js                # Seeds 4 hubs (including 1 non-operational)
│   ├── utils/
│   │   ├── calculateCharge.js         # Authoritative pricing formula
│   │   └── generateTrackingId.js      # SP + timestamp + random digits
│   ├── .env.example
│   ├── package.json
│   └── server.js                      # Express entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ParcelCard.jsx         # Presentational card with StatusBadge & Cancel
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # Global { customer, token, role } state
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx         # Lazy-loaded agent operations page
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   └── api.js                 # Fetch API client
│   │   ├── utils/
│   │   │   └── chargeCalculator.js    # Client-side live estimate helper
│   │   ├── App.jsx                    # Router + Suspense lazy loading
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js:** v18+ (verified on v22.18.0)
- **npm:** v9+ (verified on 10.9.3)
- **MongoDB:** Local MongoDB Server running on `127.0.0.1:27017` (or MongoDB Atlas URI)

---

## MongoDB Setup

1. Ensure the local MongoDB service is running on `mongodb://127.0.0.1:27017`.
2. Set `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel` in `backend/.env`.
3. Seed initial hubs:
   ```bash
   cd backend
   npm run seed
   ```
   This inserts 4 hubs (`Anand Central Hub`, `Ahmedabad Express Hub`, `Vadodara Sorting Center` as operational, and `Surat South Hub` with `isOperational: false`).
4. **Creating an Agent Account:** Public registration always assigns `role: "customer"`. To create an agent user, register a user via `/register` (or `POST /api/v1/auth/register`) and update their document directly in MongoDB Compass or `mongosh`:
   ```js
   db.customers.updateOne(
     { email: "agent@swiftparcel.com" },
     { $set: { role: "agent" } }
   )
   ```

---

## Environment Variable Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and provide a strong `JWT_SECRET`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_strong_random_jwt_secret
PORT=5000
```

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

---

## Installation & Startup

### Backend Installation & Startup

```bash
cd backend
npm install
npm run seed
```

Start the backend using either command:

```bash
node server.js
```
or:
```bash
npm start
```

Server listens on `http://localhost:5000`.

### Frontend Installation & Startup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a customer (`bcrypt` hash, role forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and return 1h JWT (`id`, `role`) |
| `GET` | `/api/v1/hubs` | Public | List all hubs (`node-cache` 60s TTL, `X-Cache: HIT/MISS`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validate body, verify active hub, compute charge, save, emit event (`201`) |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels sorted newest first (`originHubId` populated) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel own `booked` parcel (`403` if non-owner, `400` if not `booked`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance status sequentially (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |

---

## Authentication Workflow

1. Customer registers via `POST /api/v1/auth/register` (password hashed with `bcrypt`, 10 salt rounds; `password` field has `select: false` in Mongoose).
2. User logs in via `POST /api/v1/auth/login`, receiving a signed JWT valid for `1h` containing `{ id, role }`.
3. React stores `{ customer, token, role }` in `AuthContext` and sends `Authorization: Bearer <token>` on protected requests.
4. `authGuard` verifies the token (`401` if missing/invalid/expired), and `authorize(...roles)` enforces role permissions (`403` if unauthorized).

---

## Database Schema Overview

- **Customer:** `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone` (String), `role` (`customer | agent | admin`, default `customer`), `timestamps: true`.
- **Hub:** `name` (required), `city` (required), `pincode` (required, `/^\d{6}$/`), `isOperational` (Boolean, default `true`), `timestamps: true`.
- **Parcel:** `trackingId` (required, unique), `customerId` (ref `Customer`, required), `originHubId` (ref `Hub`, required), `destinationCity` (required), `weightKg` (required, min `0.1`, max `30`), `serviceType` (`standard | express`, default `standard`), `charge` (min `0`), `status` (`booked | in-transit | out-for-delivery | delivered | cancelled`, default `booked`), `timestamps: true`, compound index `{ customerId: 1, createdAt: -1 }`.

---

## Richardson Maturity Model

The SwiftParcel API reaches **Level 2** of the Richardson Maturity Model. It organizes endpoints around distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) using appropriate HTTP verbs (`GET`, `POST`, `PATCH`) and semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without embedding HATEOAS hypermedia links (Level 3) in responses.

---

## Performance Measurements

### 1. Lazy Loading Bundle Comparison (`npm run build`)

| Build State | Main JS Bundle | Gzip Size | Lazy Chunk (`AgentPanel`) |
| :--- | :--- | :--- | :--- |
| Before `React.lazy()` | `184.71 kB` (`index-gK_5hEVk.js`) | `58.83 kB` | None (bundled in main JS) |
| After `React.lazy()` + `Suspense` | `182.43 kB` (`index-C4EPDwIP.js`) | `58.68 kB` | `3.61 kB` (`AgentPanel-C-Iytw1Q.js`, gzip `1.42 kB`) |

`AgentPanel` is loaded dynamically using `React.lazy(() => import('./pages/AgentPanel'))` and `<Suspense fallback={<LoadingSpinner message="Loading agent tools…" />}>`, so customer visits to `/`, `/book`, and `/my-parcels` never download the agent bundle until `/agent` is opened.

### 2. In-Memory Cache (`node-cache`) Timing Measurements (`GET /api/v1/hubs`)

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| 1 | `8.56 ms` | `1.13 ms` |
| 2 | `2.45 ms` | `0.80 ms` |
| 3 | `2.60 ms` | `1.35 ms` |
| **Average** | **`4.54 ms`** | **`1.09 ms`** |

Cache hits are roughly 4× faster (`1.09 ms` vs `4.54 ms`) because `node-cache` serves the serialized hub list directly from Node.js RAM instead of querying MongoDB over the network socket.

---

## EventEmitter Asynchronous Execution

When `POST /api/v1/parcels` saves a new parcel, it calls `parcelEvents.emit('parcel-booked', { trackingId, destinationCity, email })` and immediately returns HTTP `201`. The listener in `backend/listeners/notificationListener.js` logs `[NOTIFY] start` and schedules a 2-second `setTimeout` before logging `[NOTIFY] done`, keeping the API non-blocking.

Actual observed server console output:

```text
[NOTIFY] start [2026-12-08T08:25:06.552Z] Sending SMS notification for parcel SP17967183065439578 to VerifyTestCity (testcust@example.com)
[POST] /api/v1/parcels 201 12 ms
...
[NOTIFY] done  [2026-12-08T08:25:08.555Z] SMS notification delivered for parcel SP17967183065439578 (VerifyTestCity)
```

---

## Scaling Analysis

If SwiftParcel runs across three backend instances behind a load balancer, `node-cache` and the in-process `EventEmitter` break because in-process memory is isolated per instance: updating a hub on Instance A only invalidates Instance A's cache, leaving Instances B and C serving stale hub data, while events emitted on one instance cannot be consumed by workers on another. To preserve **stateless service design** and enable safe horizontal scaling, replace `node-cache` with a shared distributed cache like **Redis** (centralized TTL and invalidation) and replace the in-process `EventEmitter` with a shared message broker such as **RabbitMQ** or **Apache Kafka** so any instance can handle requests and process notifications reliably.

---

## Screenshots & Examination Report

- **Examination Report:** [`24CE133_SetA_Report.pdf`](./24CE133_SetA_Report.pdf)
- **Screenshots Directory (`screenshots/`):**
  - `01_my_parcels_dashboard.png` — Captured (`MyParcelsPage` showing `ParcelCard`s, status badges, and status filter)
  - `02_postman_booking_201.png` — Pending manual Postman capture
  - `03_postman_error_400_409.png` — Pending manual Postman capture
  - `04_agentpanel_production_chunk.png` — Pending manual terminal build capture
  - `05_slow3g_lazy_loading.png` — Pending manual Chrome DevTools (Slow 3G) capture
  - `06_cache_miss_hit.png` — Pending manual Postman `X-Cache` header capture
  - `07_eventemitter_async_logs.png` — Pending manual backend console log capture
  - `08_mongodb_saved_parcel.png` — Pending manual MongoDB Compass capture
