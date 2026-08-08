import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RoleProvider, useRole } from '@/context/RoleContext';
import { DataProvider } from '@/context/DataContext';
import { AdminDataProvider } from '@/context/AdminDataContext';
import { AppShell } from '@/components/layout/AppShell';
import { RequireRole } from '@/components/layout/RequireRole';

import Dashboard from '@/pages/Dashboard';
import NewSale from '@/pages/NewSale';
import SalesHistory from '@/pages/SalesHistory';
import Inventory from '@/pages/Inventory';
import Products from '@/pages/Products';
import Customers from '@/pages/Customers';
import CustomerDetail from '@/pages/CustomerDetail';
import UtangAging from '@/pages/UtangAging';
import Reorder from '@/pages/Reorder';
import SlowMoving from '@/pages/SlowMoving';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';

import AdminDashboard from '@/pages/admin/AdminDashboard';
import Stores from '@/pages/admin/Stores';
import RegisterStore from '@/pages/admin/RegisterStore';
import StoreDetail from '@/pages/admin/StoreDetail';

function RootRedirect() {
  const { role } = useRole();
  return <Navigate to={role === 'admin' ? '/admin' : '/dashboard'} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AppShell />}>
        <Route index element={<RootRedirect />} />

        <Route
          path="admin"
          element={
            <RequireRole roles={['admin']}>
              <AdminDashboard />
            </RequireRole>
          }
        />
        <Route
          path="admin/stores"
          element={
            <RequireRole roles={['admin']}>
              <Stores />
            </RequireRole>
          }
        />
        <Route
          path="admin/stores/register"
          element={
            <RequireRole roles={['admin']}>
              <RegisterStore />
            </RequireRole>
          }
        />
        <Route
          path="admin/stores/:id"
          element={
            <RequireRole roles={['admin']}>
              <StoreDetail />
            </RequireRole>
          }
        />

        <Route
          path="dashboard"
          element={
            <RequireRole roles={['owner', 'staff']}>
              <Dashboard />
            </RequireRole>
          }
        />
        <Route
          path="new-sale"
          element={
            <RequireRole roles={['owner', 'staff']}>
              <NewSale />
            </RequireRole>
          }
        />
        <Route
          path="sales"
          element={
            <RequireRole roles={['owner', 'staff']}>
              <SalesHistory />
            </RequireRole>
          }
        />
        <Route
          path="customers"
          element={
            <RequireRole roles={['owner', 'staff']}>
              <Customers />
            </RequireRole>
          }
        />
        <Route
          path="customers/:id"
          element={
            <RequireRole roles={['owner', 'staff']}>
              <CustomerDetail />
            </RequireRole>
          }
        />
        <Route
          path="inventory"
          element={
            <RequireRole roles={['owner']}>
              <Inventory />
            </RequireRole>
          }
        />
        <Route
          path="products"
          element={
            <RequireRole roles={['owner']}>
              <Products />
            </RequireRole>
          }
        />
        <Route
          path="utang-aging"
          element={
            <RequireRole roles={['owner']}>
              <UtangAging />
            </RequireRole>
          }
        />
        <Route
          path="reorder"
          element={
            <RequireRole roles={['owner']}>
              <Reorder />
            </RequireRole>
          }
        />
        <Route
          path="slow-moving"
          element={
            <RequireRole roles={['owner']}>
              <SlowMoving />
            </RequireRole>
          }
        />
        <Route
          path="reports"
          element={
            <RequireRole roles={['owner']}>
              <Reports />
            </RequireRole>
          }
        />
        <Route
          path="settings"
          element={
            <RequireRole roles={['owner']}>
              <Settings />
            </RequireRole>
          }
        />

        <Route path="*" element={<RootRedirect />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <RoleProvider>
      <DataProvider>
        <AdminDataProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AdminDataProvider>
      </DataProvider>
    </RoleProvider>
  );
}