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
