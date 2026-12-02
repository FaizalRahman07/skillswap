import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./auth";
import AnimatedBackground from "./components/AnimatedBackground";
import AppHeader from "./components/AppHeader";
import PageTransition from "./components/PageTransition";
import DashboardPage from "./pages/Dashboard";
import ExplorePage from "./pages/Explore";
import LandingPage from "./pages/Landing";
import LoginPage from "./pages/Login";
import MePage from "./pages/Me";
import ProfilePage from "./pages/Profile";
import RegisterPage from "./pages/Register";
import RequestsPage from "./pages/Requests";

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <span className="spinner" aria-label="Loading" />
      <span className="loading-text">SkillSwap</span>
    </div>
  );
}

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="container app-main">
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  );
}

function LegacyProfileRedirect() {
  const { id } = useParams();
  return <Navigate to={`/users/${id}`} replace />;
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AnimatedBackground />
        <div className="app-frame">
          <Routes>
            <Route
              path="/"
              element={
                <PageTransition>
                  <LandingPage />
                </PageTransition>
              }
            />
            <Route
              path="/login"
              element={
                <PublicOnly>
                  <PageTransition>
                    <LoginPage />
                  </PageTransition>
                </PublicOnly>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnly>
                  <PageTransition>
                    <RegisterPage />
                  </PageTransition>
                </PublicOnly>
              }
            />
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/users/:id" element={<ProfilePage />} />
              <Route path="/me" element={<MePage />} />
              <Route path="/requests" element={<RequestsPage />} />
              <Route path="/browse" element={<Navigate to="/explore" replace />} />
              <Route path="/profile" element={<Navigate to="/me" replace />} />
              <Route path="/profile/:id" element={<LegacyProfileRedirect />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
