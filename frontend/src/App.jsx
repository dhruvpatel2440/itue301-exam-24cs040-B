import { lazy, Suspense } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

export default function App() {
  return <><a className="skip-link" href="#main">Skip to content</a><NavBar /><main id="main">
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
      <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
      <Route path="/doctor" element={<ProtectedRoute role="doctor"><Suspense fallback={<div className="panel"><p role="status">Loading doctor tools…</p><div className="skeleton" /></div>}><DoctorPanel /></Suspense></ProtectedRoute>} />
      <Route path="*" element={<section className="panel"><h1 className="heading-4">Page not found</h1><Link to="/">Return to MediSlot</Link></section>} />
    </Routes>
  </main><footer className="caption-2">MediSlot · AWDF Set B · 24cs040</footer></>;
}
