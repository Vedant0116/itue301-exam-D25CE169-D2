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
