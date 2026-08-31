import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Layout
import MainLayout from '../layouts/MainLayout';

// Pages
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import UserManagement from '../pages/UserManagement';
import LocationManagement from '../pages/LocationManagement';
import CropManagement from '../pages/CropManagement';
import EconomicCentreManagement from '../pages/EconomicCentreManagement';
import MarketPrices from '../pages/MarketPrices';
import CultivationPlanMonitoring from '../pages/CultivationPlanMonitoring';
import SupplyAnalysisView from '../pages/SupplyAnalysisView';
import AdvisoriesNotifications from '../pages/AdvisoriesNotifications';
import RuleSettings from '../pages/RuleSettings';
import Reports from '../pages/Reports';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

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
        <Route path="users" element={<UserManagement />} />
        <Route path="locations" element={<LocationManagement />} />
        <Route path="crops" element={<CropManagement />} />
        <Route path="economic-centres" element={<EconomicCentreManagement />} />
        <Route path="market-prices" element={<MarketPrices />} />
        <Route path="cultivation-plans" element={<CultivationPlanMonitoring />} />
        <Route path="supply-analysis" element={<SupplyAnalysisView />} />
        <Route path="advisories" element={<AdvisoriesNotifications />} />
        <Route path="notifications" element={<AdvisoriesNotifications />} />
        <Route path="settings" element={<RuleSettings />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
