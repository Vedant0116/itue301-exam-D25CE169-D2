# SwiftParcel – Frontend

React + Vite app for the SwiftParcel courier booking system. It talks to the Express API in `../backend`.

## Run it

```bash
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000 (the backend URL)
npm run dev            # http://localhost:5173
npm run build          # production build
npm run lint           # oxlint
```

Start the backend first (see the root `README.md`).

## Pages and routes (`src/App.jsx`, React Router)

| URL           | Page / component | Who can open it |
| ------------- | ---------------- | --------------- |
| `/login`      | LoginPage        | Everyone (logged-in users are sent to `/`) |
| `/register`   | RegisterPage     | Everyone (creates a **customer**) |
| `/`           | Home             | Any logged-in user |
| `/book`       | BookParcelPage   | Customers |
| `/my-parcels` | MyParcelsPage    | Customers |
| `/agent`      | AgentPanel       | Agents (loaded with `React.lazy` + `Suspense`) |

## Main pieces

- `src/context/AuthContext.jsx` – keeps the logged-in user and JWT in React Context and `localStorage` (`useAuth()`).
- `src/components/ProtectedRoute.jsx` – sends logged-out users to `/login` and wrong roles to `/`.
- `src/api.js` – one axios instance; adds `Authorization: Bearer <token>` to every request.
- `src/components/ParcelCard.jsx` – reusable card for one parcel (with Cancel button while `Booked`).
- `src/components/AgentPanel.jsx` – every parcel, with a button to move it one status forward.
- `src/utils/charge.js` – shows the charge live (₹50 + ₹20/kg, ×1.5 express, rounded). The backend calculates the real charge.
