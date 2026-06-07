import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TrainingPage from './pages/TrainingPage';
import QuizPage from './pages/QuizPage';
import SimulatorPage from './pages/SimulatorPage';
import RiskClassifierPage from './pages/RiskClassifierPage';
import ResultsPage from './pages/ResultsPage';
import CertificatePage from './pages/CertificatePage';
import AdminPage from './pages/AdminPage';
import SettingsPage from './pages/SettingsPage';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Auth Guard Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-biosafe-bg">
        <div className="flex items-center gap-3 text-biosafe-muted text-sm font-medium">
          <div className="flex gap-1">
            <span className="w-2.5 h-2.5 bg-biosafe-green rounded-full animate-bounce"></span>
            <span className="w-2.5 h-2.5 bg-biosafe-green rounded-full animate-bounce delay-100"></span>
            <span className="w-2.5 h-2.5 bg-biosafe-green rounded-full animate-bounce delay-200"></span>
          </div>
          Loading BioSafe Academy...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !user.isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Main Layout Wrapper
const AppLayout = () => {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-biosafe-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 max-w-4xl mx-auto w-100% w-full overflow-y-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/training" element={<TrainingPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/classifier" element={<RiskClassifierPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/certificate" element={<CertificatePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
