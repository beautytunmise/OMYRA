import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PublicApp from "./pages/PublicApp.jsx";
import DashboardApp from "./pages/DashboardApp.jsx";
import {
  AboutPage,
  FeaturesPage,
  SciencePage,
  FAQPage,
  ContactPage,
} from "./pages/PublicPages.jsx";
import omyraLogo from "./assets/OMYRA.png";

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
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/science" element={<SciencePage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/register"
            element={<Navigate to="/dashboard" replace />}
          />
          <Route path="/dashboard/*" element={<DashboardApp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}
