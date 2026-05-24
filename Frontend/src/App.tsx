import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PublicLayout } from './components/PublicLayout';
import { AdminLayout } from './components/AdminLayout';

// Pages
import { PublicOffers } from './pages/PublicOffers';
import { PublicOfferDetail } from './pages/PublicOfferDetail';
import { Confirmation } from './pages/Confirmation';
import { AdminLogin } from './pages/AdminLogin';
import { AdminRegister } from './pages/AdminRegister';
import { Dashboard } from './pages/Dashboard';
import { Offers } from './pages/Offers';
import { Bookings } from './pages/Bookings';
import { Profile } from './pages/Profile';

// Route Guard Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Customer Public Pages */}
            <Route path="/" element={<PublicLayout><PublicOffers /></PublicLayout>} />
            <Route path="/offers/:id" element={<PublicLayout><PublicOfferDetail /></PublicLayout>} />
            <Route path="/confirmation" element={<PublicLayout><Confirmation /></PublicLayout>} />

            {/* Merchant Access Pages */}
            <Route path="/login" element={<AdminLogin />} />
            <Route path="/register" element={<AdminRegister />} />

            {/* Merchant Admin Portal (Protected) */}
            <Route path="/admin/dashboard" element={<ProtectedRoute><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
            <Route path="/admin/offers" element={<ProtectedRoute><AdminLayout><Offers /></AdminLayout></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute><AdminLayout><Bookings /></AdminLayout></ProtectedRoute>} />
            <Route path="/admin/profile" element={<ProtectedRoute><AdminLayout><Profile /></AdminLayout></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
