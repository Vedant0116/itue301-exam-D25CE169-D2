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
  middleware/       e.g. JWT auth check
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
