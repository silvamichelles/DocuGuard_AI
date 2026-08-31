import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AdminRoute from "./components/AdminRoute";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import ScanPage from "./pages/ScanPage";
import ResultPage from "./pages/ResultPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CertificateManager from "./pages/admin/CertificateManager";
import ScanAudit from "./pages/admin/ScanAudit";
import AdminUsers from "./pages/admin/AdminUsers";
import PendingApproval from "./pages/admin/PendingApproval";

function RequireAuth({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return null;
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes - no login required */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/result" element={<ResultPage />} />
          <Route path="/login" element={<LoginPage />} />
          {/* Authenticated non-admin route */}
          <Route path="/admin/pending" element={<RequireAuth><PendingApproval /></RequireAuth>} />
          {/* Admin-only routes */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/certificates" element={<AdminRoute><CertificateManager /></AdminRoute>} />
          <Route path="/admin/scans" element={<AdminRoute><ScanAudit /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
