import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './design-system/components/ThemeProvider';
import { Toaster } from 'sonner';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TrainingPage from './pages/TrainingPage';
import QuizPage from './pages/QuizPage';
import SimulatorPage from './pages/SimulatorPage';
import RiskClassifierPage from './pages/RiskClassifierPage';
import ProtocolLibraryPage from './pages/ProtocolLibraryPage';
import PeerReviewPage from './pages/PeerReviewPage';
import ResultsPage from './pages/ResultsPage';
import CertificatePage from './pages/CertificatePage';
import AdminPage from './pages/AdminPage';
import SettingsPage from './pages/SettingsPage';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import CommandPalette from './components/CommandPalette';

// Auth Guard Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--color-bg-base)] text-[var(--color-text-primary)]">
        <div className="flex items-center gap-3 text-[var(--color-text-secondary)] text-sm font-mono font-medium">
          <div className="flex gap-1">
            <span className="w-2 h-2 bg-[var(--color-teal)] rounded-full animate-bounce"></span>
            <span className="w-2 h-2 bg-[var(--color-teal)] rounded-full animate-bounce [animation-delay:0.2s]"></span>
            <span className="w-2 h-2 bg-[var(--color-teal)] rounded-full animate-bounce [animation-delay:0.4s]"></span>
          </div>
          Initializing BioSafe Operations...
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
  const [cmdkOpen, setCmdkOpen] = useState(false);

  return (
    <div className="flex flex-row min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text-primary)]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar setCmdkOpen={setCmdkOpen} />
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/training" element={<TrainingPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/classifier" element={<RiskClassifierPage />} />
            <Route path="/protocols" element={<ProtocolLibraryPage />} />
            <Route path="/peer-review" element={<PeerReviewPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/certificate" element={<CertificatePage />} />
            <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminPage /></ProtectedRoute>} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
      <CommandPalette open={cmdkOpen} setOpen={setCmdkOpen} />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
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
      <Toaster theme="dark" position="bottom-right" closeButton />
    </ThemeProvider>
  );
}

export default App;
