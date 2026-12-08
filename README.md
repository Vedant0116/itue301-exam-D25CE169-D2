# SwiftParcel – Courier Booking & Tracking System

ITUE301 AWDF practical exam project.

## Tech stack

- **Frontend:** React + Vite (`frontend/`)
- **Backend:** Node.js + Express (`backend/`)
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (`jsonwebtoken`) + password hashing (`bcryptjs`)

## Folder structure

```
backend/
  config/db.js      MongoDB connection
  models/           Mongoose schemas (User, Parcel, ...)
  routes/           API route files
  controllers/      Logic for each route
  middleware/       requestLogger, authGuard, authorize, validateParcel, errors
  seed/seedHubs.js  Adds sample hubs and an admin user (npm run seed)
  server.js         Starts the Express server
  .env.example      Sample environment variables
frontend/
  src/              React code (pages and components go here)
  .env.example      Backend API URL
```

## How to run

You need Node.js and MongoDB (local or MongoDB Atlas).

### Backend

```bash
cd backend
npm install
cp .env.example .env   # then edit the values
npm run dev            # starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev            # starts on http://localhost:5173
```

## Authentication (customer register and login)

| Method | URL                      | Body                                  | Auth needed |
| ------ | ------------------------ | ------------------------------------- | ----------- |
| POST   | `/api/v1/auth/register`  | `{ name, email, phone, password }`    | No          |
| POST   | `/api/v1/auth/login`     | `{ email, password }`                 | No          |
| GET    | `/api/v1/auth/me`        | none                                  | Yes (`Authorization: Bearer <token>`) |

- Passwords are hashed with **bcrypt** before saving, so the real password is never stored.
- On success both register and login return a **JWT token** that expires in **1 hour**, plus the user's details.
- Validation: all fields required, valid email, 10-digit phone, password at least 6 characters, email must not already be registered.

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

Both routes need `Authorization: Bearer <token>` (from login or register).

| Method | URL                   | Body                                                      | What it does |
| ------ | --------------------- | --------------------------------------------------------- | ------------ |
| POST   | `/api/v1/parcels`     | `{ sender, receiver, weight, deliveryType }`              | Book a parcel |
| GET    | `/api/v1/parcels/my`  | none                                                      | List only the logged-in customer's parcels (newest first) |

- `sender` and `receiver` are `{ name, phone, address }`; phone must be 10 digits.
- `weight` is in kg, greater than 0 and at most 50. `deliveryType` is `standard` or `express`.
- **Charge is calculated on the backend** (`backend/utils/parcelHelpers.js`): `₹50 + ₹20 × weight`, multiplied by `1.5` for express, then rounded. Any charge sent by the browser is ignored.
- Every parcel gets a unique **tracking ID** like `SP1733650000000123` (`SP` + time in ms + 3 random digits). The backend checks the ID is not already used before saving.
- New parcels start with status `Booked`.

### Try it with curl

```bash
# 1. Log in and copy the "token" from the response
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"asha@test.com","password":"secret1"}'

# 2. Book a parcel (2 kg standard = ₹90)
curl -X POST http://localhost:5000/api/v1/parcels \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PASTE_TOKEN_HERE" \
  -d '{"sender":{"name":"Asha","phone":"9876543210","address":"Pune"},"receiver":{"name":"Raj","phone":"9123456789","address":"Mumbai"},"weight":2,"deliveryType":"standard"}'

# 3. See my parcels
curl http://localhost:5000/api/v1/parcels/my \
  -H "Authorization: Bearer PASTE_TOKEN_HERE"
```

### Frontend pages

- `/book` – **BookParcelPage**: controlled form; the delivery charge updates live as you change weight or delivery type.
- `/my-parcels` – **MyParcelsPage**: shows your parcels using the reusable **ParcelCard** component.
- `src/api.js` adds the saved token to every request automatically.

## Hubs

| Method | URL                   | Body                                    | Auth needed |
| ------ | --------------------- | --------------------------------------- | ----------- |
| GET    | `/api/v1/hubs`        | none                                    | No          |
| PATCH  | `/api/v1/hubs/:id`    | any of `{ name, address, isOperational }` | Yes, **admin** only |

- A hub has a `name` (unique), an `address` and `isOperational` (`true` = open, `false` = closed).
- Run `npm run seed` in `backend/` to add 4 sample hubs (Vadodara Hub is non-operational), an admin user
  **admin@swiftparcel.com / admin123** and an agent user **agent@swiftparcel.com / agent123**. Running it again resets the hubs.
- Users have a `role`: `customer`, `agent` or `admin`. Everyone who registers is a `customer`. Only the seed script creates the `admin` and `agent`, so nobody can give themselves a higher role through the register form.

```bash
# Log in as admin, copy the token, then close a hub
curl -X PATCH http://localhost:5000/api/v1/hubs/PASTE_HUB_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PASTE_ADMIN_TOKEN" \
  -d '{"isOperational":false}'
```

## Middleware

| File | What it does |
| ---- | ------------ |
| `requestLogger.js` | Prints every request, e.g. `GET /api/v1/hubs 200 - 5 ms` |
| `authGuard.js` | Checks the JWT (`Authorization: Bearer <token>`) and puts the user in `req.user`. 401 if missing, invalid or expired |
| `authorize.js` | `authorize("admin")` lets only those roles through. 403 otherwise. Use after `authGuard` |
| `validateParcel.js` | Checks the booking form (names, 10-digit phones, weight 0–50 kg, delivery type). 400 on bad input |
| `errorMiddleware.js` | `notFound` sends 404 for unknown URLs. `errorHandler` turns every error into `{ message }`: Mongoose validation error → 400, duplicate key → 400, invalid id → 400, broken JSON → 400, anything else → 500 |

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
| GET    | `/api/v1/parcels`               | **Agent** only | Every parcel with the customer's name (used by the Agent Panel) |
| GET    | `/api/v1/parcels/:id`           | Owner or agent | One parcel |

Error responses (all `{ message }`):

| Code | When |
| ---- | ---- |
| 400  | Invalid id, missing or unknown status, or the status rule is broken (e.g. cancelling a parcel that is already In Transit) |
| 401  | No token, or token invalid/expired |
| 403  | A customer touching another customer's parcel, or a customer/admin calling an agent route |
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
- **ProtectedRoute**: not logged in → `/login`. With `role="agent"`, anyone who is not an agent is sent back to `/`.
- **Navbar**: shows the Agent Panel link only to agents.
- **MyParcelsPage**: loads `GET /parcels/my` (token added by `api.js`), shows a spinner while loading and the error message if it fails, has a **status filter** dropdown, and a **Cancel Parcel** button on `Booked` parcels.
- **AgentPanel** (`src/components/AgentPanel.jsx`): loaded with `React.lazy` + `Suspense`; the `Loader` spinner shows while its code downloads. Lists every parcel with a "Mark <next status>" button.
- **BookParcelPage**: the charge is still calculated live in the render as you type.
