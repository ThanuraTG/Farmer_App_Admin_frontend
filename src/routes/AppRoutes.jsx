import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Layout
import MainLayout from '../layouts/MainLayout';

// Pages
import AreaManagement from '../pages/AreaManagement';
import CropManagement from '../pages/CropManagement';
import CultivationDetails from '../pages/CultivationDetails';
import Dashboard from '../pages/Dashboard';
import Login from '../pages/Login';
import MarketPrices from '../pages/MarketPrices';
import Reports from '../pages/Reports';
import SupportingManagement from '../pages/SupportingManagement';
import UserManagement from '../pages/UserManagement';
import WeatherView from '../pages/WeatherView';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Authentication Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Admin Application Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute requireAdmin={true}>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="crops" element={<CropManagement />} />
        <Route path="cultivation-details" element={<CultivationDetails />} />
        <Route path="market-prices" element={<MarketPrices />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="areas" element={<AreaManagement />} />
        <Route path="locations" element={<Navigate to="/areas" replace />} />
        <Route path="weather" element={<WeatherView />} />
        <Route path="reports" element={<Reports />} />
        <Route path="supporting-management" element={<SupportingManagement />} />
        <Route path="notifications" element={<Navigate to="/supporting-management" replace />} />
        <Route path="advisories" element={<Navigate to="/supporting-management" replace />} />
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
