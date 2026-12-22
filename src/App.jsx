import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import PublicApp from './pages/PublicApp.jsx'
import AuthApp from './pages/AuthApp.jsx'
import DashboardApp from './pages/DashboardApp.jsx'
import { AboutPage, FeaturesPage, SciencePage, FAQPage, ContactPage } from './pages/PublicPages.jsx'
import { useStore } from './store/useStore.js'

function ProtectedRoute({children}) {
  const authenticated = useStore((state) => state.authenticated)
  return authenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicApp />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/science" element={<SciencePage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<AuthApp mode="login" />} />
        <Route path="/register" element={<AuthApp mode="register" />} />
        <Route path="/dashboard/*" element={<ProtectedRoute><DashboardApp /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}