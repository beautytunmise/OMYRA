import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import PublicApp from "./pages/PublicApp.jsx";
import AuthApp from "./pages/AuthApp.jsx";
import DashboardApp from "./pages/DashboardApp.jsx";
import SurpriseMe from "./pages/SurpriseMe.jsx";
import AdminApp from "./pages/AdminApp.jsx";
import {
  AboutPage,
  FeaturesPage,
  SciencePage,
  FAQPage,
  ContactPage,
} from "./pages/PublicPages.jsx";
import { useStore } from "./store/useStore.js";
import {
  isAdminEmail,
  upsertUserRecord,
} from "./services/users/userDirectory.js";
import omyraLogo from "./assets/OMYRA.png";

function AdminRoute({ children }) {
  const authenticated = useStore((state) => state.authenticated);
  const user = useStore((state) => state.user);
  const location = useLocation();

  if (!authenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdminEmail(user.email)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function ProtectedRoute({ children }) {
  const authenticated = useStore((state) => state.authenticated);
  const user = useStore((state) => state.user);
  const location = useLocation();

  useEffect(() => {
    if (!authenticated) return undefined;

    upsertUserRecord(user);
    const interval = window.setInterval(
      () => upsertUserRecord(user),
      5 * 60 * 1000,
    );
    return () => window.clearInterval(interval);
  }, [authenticated, user]);

  return authenticated ? (
    children
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(
      () => setShowSplash(false),
      reduceMotion ? 700 : 2600,
    );
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      {showSplash && (
        <div className="splash-screen" role="status" aria-label="Loading OMYRA">
          <div className="splash-mark">
            <span className="splash-ring" aria-hidden="true" />
            <img
              src={omyraLogo}
              alt="OMYRA - Global Food and Nutritional Intelligence"
            />
          </div>
          <div className="splash-progress" aria-hidden="true">
            <span />
          </div>
        </div>
      )}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicApp />} />
          <Route path="/surprise-me" element={<SurpriseMe />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/science" element={<SciencePage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<AuthApp mode="login" />} />
          <Route path="/register" element={<AuthApp mode="register" />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminApp />
              </AdminRoute>
            }
          />
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <DashboardApp />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}
