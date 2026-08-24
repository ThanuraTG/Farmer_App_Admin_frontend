import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Layout
import MainLayout from '../layouts/MainLayout';

// Pages
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import AreaManagement from '../pages/AreaManagement';
import ProductManagement from '../pages/ProductManagement';
import PriceRecords from '../pages/PriceRecords';
import DemandRecords from '../pages/DemandRecords';
import Reports from '../pages/Reports';
import UserManagement from '../pages/UserManagement';
import CropList from '../pages/CropList';
import WeatherView from '../pages/WeatherView';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Main Application Layout Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Default route redirects to dashboard */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="weather" element={<WeatherView />} />
        
        {/* Admin Only catalog pages */}
        <Route
          path="areas"
          element={
            <ProtectedRoute requireAdmin={true}>
              <AreaManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="products"
          element={
            <ProtectedRoute requireAdmin={true}>
              <ProductManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute requireAdmin={true}>
              <UserManagement />
            </ProtectedRoute>
          }
        />

        {/* Regular Protected pages */}
        <Route path="prices" element={<PriceRecords />} />
        <Route path="demand" element={<DemandRecords />} />
        <Route path="reports" element={<Reports />} />
        <Route path="crops" element={<CropList />} />
      </Route>

      {/* Fallback Catch-all Route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
