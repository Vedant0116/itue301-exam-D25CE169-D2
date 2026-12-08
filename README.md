# SwiftParcel – Courier Booking & Tracking System

ITUE301 AWDF practical exam project (Set A).

| | |
| --- | --- |
| **Name** | Vedant Bhatt |
| **Roll number** | D25CE169 |
| **Department / Batch** | Computer Engineering (CE) / D2 |
| **Practical** | ITUE301 – Set A |
| **Report** | [`D25CE169_SetA_Report.pdf`](D25CE169_SetA_Report.pdf) |

SwiftParcel is a full-stack courier booking and tracking web app. Customers register, log in, book parcels from an origin hub and track their status. A delivery agent moves each parcel through `Booked → In Transit → Out for Delivery → Delivered`, and a customer can cancel a parcel while it is still `Booked`.

## Features

- Customer registration and login with bcrypt-hashed passwords and 1-hour JWT tokens
- Role-based access with three roles: `customer`, `agent`, `admin`
- Parcel booking with charges calculated on the backend and a unique tracking ID
- "My Parcels" list with status filter and a cancel button
- Agent Panel (lazy-loaded with `React.lazy` + `Suspense`) for status updates
- Hub list cached in memory for 60 seconds (`X-Cache: MISS / HIT`)
- Event-driven booking notification (`EventEmitter`, simulated 2 s SMS)
- Central request logging, validation and error-handling middleware

## Tech stack

| Layer | Technology |
| ----- | ---------- |
| Frontend | React 19, Vite, React Router, Axios, React Context |
| Backend | Node.js, Express 5 |
| Database | MongoDB (local, Docker or Atlas) with Mongoose |
| Authentication | JWT (`jsonwebtoken`), password hashing (`bcryptjs`) |
| Caching | `node-cache` (in-memory, 60 s TTL) |
| Events | Node.js `events` module (`EventEmitter`) |
| Tools | nodemon, Postman / curl, Git and GitHub |

## API endpoints (summary)

Base URL: `http://localhost:5000/api/v1`. "Token" means the header `Authorization: Bearer <token>`.

| # | Method | Endpoint | Access | Purpose |
| - | ------ | -------- | ------ | ------- |
| 1 | POST  | `/auth/register`       | Public              | Register a customer |
| 2 | POST  | `/auth/login`          | Public              | Log in, returns JWT |
| 3 | POST  | `/parcels`             | Customer (token)    | Book a parcel |
| 4 | GET   | `/parcels/my`          | Customer (token)    | List my parcels, newest first |
| 5 | PATCH | `/parcels/:id/cancel`  | Parcel owner (token)| Cancel while `Booked` |
| 6 | PATCH | `/parcels/:id/status`  | Agent (token)       | Move to the next status |
| 7 | GET   | `/hubs`                | Public              | List hubs (cached 60 s) |
| 8 | PATCH | `/hubs/:id`            | Agent (token)       | Update a hub, clears cache |

Extra helper routes: `GET /auth/me` (logged-in user), `GET /parcels` (agent: all parcels, used by the Agent Panel), `GET /parcels/:id` (owner or agent). Full details for each group are in the sections below.

## Folder structure

```
backend/
  config/db.js      MongoDB connection
  models/           Mongoose schemas: Customer (collection "customers"), Parcel ("parcels"), Hub ("hubs")
  routes/           API route files
  controllers/      Logic for each route
  middleware/       requestLogger, authGuard, authorize, validateParcel, validateStatus, errors
  utils/cache.js    Shared node-cache instance (hubs list, 60 s TTL)
  events/           parcelEvents.js: custom EventEmitter (one shared instance)
  listeners/        notificationListener.js: fake SMS on "parcel-booked"
  seed/seedHubs.js  Adds 4 sample hubs, an admin and an agent (npm run seed)
  server.js         Starts the Express server
  .env.example      Sample environment variables
frontend/
  src/pages/        LoginPage, RegisterPage, Home, BookParcelPage, MyParcelsPage
  src/components/   Navbar, ProtectedRoute, ParcelCard, AgentPanel (lazy), Loader
  src/context/      AuthContext (logged-in user + token)
  .env.example      Backend API URL
```

## MongoDB collections and schemas

All three schemas use `{ timestamps: true }`, so every document also has `createdAt` and `updatedAt`.

### `customers` (model `Customer`)

| Field      | Type   | Rules |
| ---------- | ------ | ----- |
| `name`     | String | required |
| `email`    | String | required, unique, lowercase, valid email format |
| `password` | String | required, saved only as a bcrypt hash |
| `phone`    | String | required, exactly 10 digits |
| `role`     | String | `customer` \| `agent` \| `admin`, default `customer` |

Agents and admins are stored in `customers` too; their `role` tells them apart.

### `hubs` (model `Hub`)

| Field           | Type    | Rules |
| --------------- | ------- | ----- |
| `name`          | String  | required, unique |
| `city`          | String  | required |
| `pincode`       | String  | required, exactly 6 digits |
| `isOperational` | Boolean | default `true` (`false` = closed hub) |

### `parcels` (model `Parcel`)

| Field             | Type     | Rules |
| ----------------- | -------- | ----- |
| `trackingId`      | String   | required, unique (e.g. `SP1733650000000123`) |
| `customerId`      | ObjectId | required, ref `Customer` |
| `originHubId`     | ObjectId | required, ref `Hub` (must exist and be operational when booking) |
| `destinationCity` | String   | required |
| `weightKg`        | Number   | required, 0.1 to 50 |
| `serviceType`     | String   | required, `standard` \| `express` |
| `charge`          | Number   | required, calculated on the backend |
| `status`          | String   | `Booked` \| `In Transit` \| `Out for Delivery` \| `Delivered` \| `Cancelled`, default `Booked` |

These are the only parcel fields. Customer details (name, email, phone) come from `customerId`, and hub details from `originHubId`, using Mongoose `populate`.

Index: `parcelSchema.index({ customerId: 1, createdAt: -1 })` makes "my parcels, newest first" fast.

## How to run

### 1. What you need

- **Node.js** 18 or newer (`node -v`)
- **MongoDB**, one of:
  - Local MongoDB Community Server running on `mongodb://127.0.0.1:27017`, or
  - Docker: `docker run -d --name swiftparcel-mongo -p 27017:27017 mongo:7`, or
  - A free MongoDB Atlas cluster (copy its connection string)

### 2. Backend (terminal 1)

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

Edit `backend/.env`:

| Variable     | Example                                    | Meaning |
| ------------ | ------------------------------------------ | ------- |
| `PORT`       | `5000`                                     | Port the API runs on |
| `MONGO_URI`  | `mongodb://127.0.0.1:27017/swiftparcel`    | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | any long random text                       | Secret used to sign the 1-hour JWT tokens |

Then add the sample data and start the server:

```bash
npm run seed   # 4 hubs (Vadodara is non-operational) + admin and agent accounts
npm run dev    # http://localhost:5000  (or: npm start)
```

Seeded accounts (customers register themselves on the Register page):

| Role  | Email                   | Password   |
| ----- | ----------------------- | ---------- |
| Agent | `agent@swiftparcel.com` | `agent123` |
| Admin | `admin@swiftparcel.com` | `admin123` |

### 3. Frontend (terminal 2)

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000
npm run dev            # http://localhost:5173
npm run build          # optional: production build check
```

### 4. Quick check

1. Open http://localhost:5173, register a customer, book a parcel, open My Parcels.
2. Log out, log in as the agent, open Agent Panel and move the parcel to its next status.

> Upgrading an old database: earlier versions used other collection and field names (`users`, `customer`, `weight`, `deliveryType`, hub `address`).
> Drop the old database (or use a new name in `MONGO_URI`), run `npm run seed` and register again.

## Authentication (customer register and login)

| Method | URL                      | Body                                  | Auth needed |
| ------ | ------------------------ | ------------------------------------- | ----------- |
| POST   | `/api/v1/auth/register`  | `{ name, email, phone, password }`    | No          |
| POST   | `/api/v1/auth/login`     | `{ email, password }`                 | No          |
| GET    | `/api/v1/auth/me`        | none                                  | Yes (`Authorization: Bearer <token>`) |

- Passwords are hashed with **bcrypt** before saving, so the real password is never stored.
- On success both register and login return a **JWT token** that expires in **1 hour**, plus the user's details.
- Validation: all fields required, valid email, 10-digit phone, password at least 6 characters. An email that is already registered gets **409 Conflict**.
- Registration always creates role `customer`; any `role` sent in the body is ignored.

### Try it with curl (backend running on port 5000)

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha","email":"asha@test.com","phone":"9876543210","password":"secret1"}'

curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"asha@test.com","password":"secret1"}'
```

### Frontend pages

- `/register` – create an account (logs you in straight away)
- `/login` – log in
- `/` – home page, only visible when logged in

The logged-in user and token are kept in **React Context** (`src/context/AuthContext.jsx`) and saved in `localStorage`, so a page refresh keeps you logged in until the token expires.

## Parcel booking (customers only)

Both routes need `Authorization: Bearer <token>` of a **customer**. Agents and admins get **403**.

| Method | URL                   | Body                                                      | What it does |
| ------ | --------------------- | --------------------------------------------------------- | ------------ |
| POST   | `/api/v1/parcels`     | `{ originHubId, destinationCity, weightKg, serviceType }` | Book a parcel |
| GET    | `/api/v1/parcels/my`  | none                                                      | List only the logged-in customer's parcels (newest first), with `originHubId` populated as `{ name, city }` |

- `originHubId` is the `_id` of a hub from `GET /api/v1/hubs`. Missing or not a valid id → 400, no such hub → 404, non-operational hub → 400.
- `destinationCity` is **required**: the city the parcel goes to. Missing or empty → 400.
- `weightKg` is greater than 0 and at most 50. `serviceType` is `standard` or `express`.
- **Charge is calculated on the backend** (`backend/utils/parcelHelpers.js`): `₹50 + ₹20 × weightKg`, multiplied by `1.5` for express, then rounded. Any charge sent by the browser is ignored.
- Every parcel gets a unique **tracking ID** like `SP1733650000000123` (`SP` + time in ms + 3 random digits). The backend checks the ID is not already used before saving.
- New parcels start with status `Booked`.

### Try it with curl

```bash
# 1. Log in and copy the "token" from the response
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"asha@test.com","password":"secret1"}'

# 2. Copy a hub "_id" (an operational one) from the hub list
curl http://localhost:5000/api/v1/hubs

# 3. Book a parcel (2 kg standard = ₹90)
curl -X POST http://localhost:5000/api/v1/parcels \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PASTE_TOKEN_HERE" \
  -d '{"originHubId":"PASTE_HUB_ID","destinationCity":"Mumbai","weightKg":2,"serviceType":"standard"}'

# 4. See my parcels (originHubId shows the hub's name and city)
curl http://localhost:5000/api/v1/parcels/my \
  -H "Authorization: Bearer PASTE_TOKEN_HERE"
```

### Frontend pages

- `/book` – **BookParcelPage**: controlled form with an **Origin hub** dropdown (operational hubs from `GET /hubs`); the delivery charge updates live as you change weight or service type.
- `/my-parcels` – **MyParcelsPage**: shows your parcels using the reusable **ParcelCard** component.
- `src/api.js` adds the saved token to every request automatically.

## Hubs

| Method | URL                   | Body                                    | Auth needed |
| ------ | --------------------- | --------------------------------------- | ----------- |
| GET    | `/api/v1/hubs`        | none                                    | No          |
| PATCH  | `/api/v1/hubs/:id`    | any of `{ name, city, pincode, isOperational }` | Yes, **agent** only |

- A hub has a `name` (unique), a `city`, a 6-digit `pincode` and `isOperational` (`true` = open, `false` = closed).
- Run `npm run seed` in `backend/` to add 4 sample hubs (Vadodara Hub is non-operational), an admin
  **admin@swiftparcel.com / admin123** and an agent user **agent@swiftparcel.com / agent123**. Running it again resets the hubs.
- Accounts (collection `customers`) have a `role`: `customer`, `agent` or `admin`. Everyone who registers is a `customer`. Only the seed script creates the `admin` and `agent`, so nobody can give themselves a higher role through the register form.

```bash
# Log in as agent@swiftparcel.com / agent123, copy the token, then close a hub
curl -X PATCH http://localhost:5000/api/v1/hubs/PASTE_HUB_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PASTE_AGENT_TOKEN" \
  -d '{"isOperational":false}'
```

## Middleware

| File | What it does |
| ---- | ------------ |
| `requestLogger.js` | Prints every request, e.g. `GET /api/v1/hubs 200 - 5 ms` |
| `authGuard.js` | Checks the JWT (`Authorization: Bearer <token>`) and puts the user in `req.user`. 401 if missing, invalid or expired |
| `authorize.js` | `authorize("agent")` lets only those roles through. 403 otherwise. Use after `authGuard` |
| `validateParcel.js` | Checks the booking form (origin hub id, destination city, weightKg 0–50, service type). 400 on bad input |
| `errorMiddleware.js` | `notFound` sends 404 for unknown URLs. `errorHandler` turns every error into `{ message }`: Mongoose validation error → 400, duplicate key (email, hub name) → 409, invalid id → 400, broken JSON → 400, anything else → 500 |

## Cancel parcels, update status and Agent Panel

### Parcel status rules

```
Booked -> In Transit -> Out for Delivery -> Delivered
   |
   +-> Cancelled   (only while the parcel is still "Booked")
```

- Only an **agent** changes the status, and it moves forward **exactly one step at a time** (no skipping, no going back). An agent cannot set `Cancelled`.
- Only the **parcel owner** can cancel, and only while the parcel is `Booked`.
- `Delivered` and `Cancelled` are final: the status cannot change after that.
- The rules live in one place: `backend/utils/parcelHelpers.js` (`NEXT_STATUS`, `isNextStatus`, `canCancel`).

### New parcel routes

All need `Authorization: Bearer <token>`.

| Method | URL                             | Who            | What it does |
| ------ | ------------------------------- | -------------- | ------------ |
| PATCH  | `/api/v1/parcels/:id/cancel`    | Parcel owner   | Cancel the parcel (only while `Booked`) |
| PATCH  | `/api/v1/parcels/:id/status`    | **Agent** only | Body `{ "status": "In Transit" }`. Must be exactly the next status |
| GET    | `/api/v1/parcels`               | **Agent** only | Every parcel with the customer's name and origin hub (used by the Agent Panel) |
| GET    | `/api/v1/parcels/:id`           | Owner or agent | One parcel |

Error responses (all `{ message }`):

| Code | When |
| ---- | ---- |
| 400  | Invalid id, missing or unknown status, or the status rule is broken (e.g. cancelling a parcel that is already In Transit) |
| 401  | No token, or token invalid/expired |
| 403  | A customer touching another customer's parcel, a customer/admin calling an agent route, or an agent/admin calling a customer-only route |
| 409  | Duplicate value, e.g. an email that is already registered or a hub name already used |
| 404  | No parcel with that id |

```bash
# Customer cancels their own parcel
curl -X PATCH http://localhost:5000/api/v1/parcels/PARCEL_ID/cancel \
  -H "Authorization: Bearer CUSTOMER_TOKEN"

# Agent moves a parcel to the next status (log in as agent@swiftparcel.com / agent123)
curl -X PATCH http://localhost:5000/api/v1/parcels/PARCEL_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer AGENT_TOKEN" \
  -d '{"status":"In Transit"}'
```

### Frontend

- **React Router** (`src/App.jsx`): `/login` (LoginPage), `/register` (RegisterPage), `/` (Home), `/book` (BookParcelPage), `/my-parcels` (MyParcelsPage), `/agent` (AgentPanel, agent only). Unknown URLs go to `/`.
- **ProtectedRoute**: not logged in → `/login`. With a `role` (`"customer"` for `/book` and `/my-parcels`, `"agent"` for `/agent`), anyone with another role is sent back to `/`.
- **Navbar**: Book Parcel / My Parcels only for customers, Agent Panel only for agents.
- **MyParcelsPage**: loads `GET /parcels/my` (token added by `api.js`), shows a spinner while loading and the error message if it fails, has a **status filter** dropdown, and a **Cancel Parcel** button on `Booked` parcels.
- **AgentPanel** (`src/components/AgentPanel.jsx`): loaded with `React.lazy` + `Suspense`; the `Loader` spinner shows while its code downloads. Lists every parcel with a "Mark <next status>" button.
- **BookParcelPage**: the charge is still calculated live in the render as you type.

## Caching and booking notifications

### In-memory cache for `GET /api/v1/hubs`

- `backend/utils/cache.js` creates one **node-cache** instance with `stdTTL: 60`, so the hub list is kept for exactly **60 seconds**.
- First request (or after 60 s): hubs are read from MongoDB, saved in the cache, and the response has header **`X-Cache: MISS`**.
- Next requests within 60 s: hubs come straight from the cache, header **`X-Cache: HIT`**.
- When an **agent** updates a hub (`PATCH /api/v1/hubs/:id`), the cached list is deleted, so the **next GET is a `MISS`** and shows the new data.
- Note: `npm run seed` runs in a separate process and cannot clear the server's cache. After seeding, restart the server or wait 60 s.

### Event-driven notification after booking

- `backend/events/parcelEvents.js`: a class `ParcelEvents extends EventEmitter`; the file exports **one shared instance**.
- After a parcel is saved in `POST /api/v1/parcels`, the controller emits **`parcel-booked`** with `{ trackingId, destinationCity, customerEmail }`.
- `backend/listeners/notificationListener.js` (loaded once in `server.js`) handles the event: it logs `[NOTIFY] start <time>`, waits **2 seconds** to simulate sending an SMS, then logs `[NOTIFY] done <time>`.
- The listener is wrapped in `try/catch`, so an error only prints `[NOTIFY] failed ...` and never crashes the server.
- The API does **not** wait for the SMS: the `201` response is sent right away, and `[NOTIFY] done` appears about 2 seconds later.

Example terminal output:

```
[NOTIFY] start 2026-12-08T10:00:00.010Z - parcel SP1796... to Mumbai, customer asha@test.com
[2026-12-08T10:00:00.011Z] POST /api/v1/parcels 201 - 7 ms
[NOTIFY] done 2026-12-08T10:00:02.012Z - SMS sent for parcel SP1796...
```

### Response times (measured with Postman)

Send `GET http://localhost:5000/api/v1/hubs` and read the time Postman shows. To get a fresh MISS, restart the server, wait 60 s, or update a hub as an agent.

| Request | X-Cache | Response time (ms) |
| ------- | ------- | ------------------ |
| 1       | MISS    | ___                |
| 2       | MISS    | ___                |
| 3       | MISS    | ___                |
| **Average MISS** |  | **___**          |
| 1       | HIT     | ___                |
| 2       | HIT     | ___                |
| 3       | HIT     | ___                |
| **Average HIT**  |  | **___**          |

### Why is a cache HIT faster?

On a MISS the server has to send a query to MongoDB, wait for the database to find and return the hubs, and turn them into objects. On a HIT the hub list is already in the server's own memory (RAM), so it is returned straight away with no database trip and no network wait.

### Scaling analysis (3 backend instances)

With 3 backend instances behind a load balancer, each one has its **own** node-cache and its **own** EventEmitter.
If an agent's PATCH reaches instance 1, only instance 1 clears its cache; instances 2 and 3 keep serving the old hub list (stale data) for up to 60 s.
An EventEmitter event also stays inside the one process that emitted it, so if that instance crashes or restarts, its pending notifications are lost and other instances cannot pick up the work.
A shared **Redis** cache gives all instances the same data and one place to invalidate, and a shared **queue** (Redis/BullMQ, RabbitMQ) stores notification jobs safely so any instance can process them and retry on failure.

## Testing

Testing was done by hand with Postman/curl and the browser. There is no automated test script.

| # | Test | Expected result |
| - | ---- | --------------- |
| 1 | Register a new customer | 201 + token |
| 2 | Register the same email again | 409 Conflict |
| 3 | Login with correct / wrong password | 200 + token / 401 |
| 4 | Call `/parcels/my` without a token | 401 |
| 5 | Book 20 kg express from an operational hub | 201, charge ₹675, status `Booked` |
| 6 | Book from the non-operational Vadodara Hub | 400 |
| 7 | Book as the agent | 403 |
| 8 | Agent sets `Booked → Delivered` (skips steps) | 400 |
| 9 | Agent sets `Booked → In Transit` | 200 |
| 10 | Customer cancels a parcel that is `In Transit` | 400 |
| 11 | `GET /hubs` twice within 60 s | `X-Cache: MISS`, then `HIT` |
| 12 | Agent PATCHes a hub, then `GET /hubs` | `X-Cache: MISS` |
| 13 | Book a parcel and watch the backend terminal | `[NOTIFY] done` about 2 s after the 201 |

## Screenshots

Screenshots of the Login page, the Home page after login and the Book Parcel page (₹675 charge for 20 kg express) are in section 10.2 of the report (`D25CE169_SetA_Report.pdf`).

## Submission

| Item | Value |
| ---- | ----- |
| GitHub repository | https://github.com/Vedant0116/itue301-exam-D25CE169-D2 |
| Branch | `main` |
| Final commit SHA | `________________` (fill in after the last merge: `git rev-parse HEAD`) |
| Report | `D25CE169_SetA_Report.pdf` (repository root) |
