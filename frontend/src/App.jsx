import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Loader from "./components/Loader";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

// React.lazy: the AgentPanel code is downloaded only when someone opens /agent,
// not when the app first loads. Customers never download it at all.
const AgentPanel = lazy(() => import("./components/AgentPanel"));

function App() {
  const { isLoggedIn } = useAuth();

  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Routes>
          {/* Pages that need login */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          {/* Customer only: agents and admins cannot book or have parcels */}
          <Route
            path="/book"
            element={
              <ProtectedRoute role="customer">
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute role="customer">
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />

          {/* Agent only. Suspense shows the Loader while AgentPanel is downloading. */}
          <Route
            path="/agent"
            element={
              <ProtectedRoute role="agent">
                <Suspense fallback={<Loader text="Loading Agent Panel..." />}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* If already logged in, skip the login/register pages */}
          <Route path="/login" element={isLoggedIn ? <Navigate to="/" /> : <LoginPage />} />
          <Route path="/register" element={isLoggedIn ? <Navigate to="/" /> : <RegisterPage />} />

          {/* Unknown URL -> home page */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
