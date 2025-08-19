import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Pages
import Landing from './Pages/Landing';
import Login from './Pages/Auth/Login';
import Register from './Pages/Auth/Register';
import DashboardLayout from './Pages/Dashboard/DashboardLayout';
import DashboardIndex from './Pages/Dashboard/Index';
import ProductsPage from './Pages/Dashboard/ProductsPage';
import SuppliersPage from './Pages/Dashboard/SuppliersPage';
import IncomingPage from './Pages/Dashboard/IncomingPage';
import CustomersPage from './Pages/Dashboard/CustomerPage';
import ExpensesPage from './Pages/Dashboard/ExpensesPage';

// Auth Hook
import { useAuth } from "@/Hooks/UseAuth";
import type { JSX } from "react";

// Protected Route Wrapper
function ProtectedRoute({ children, allowedRoles }: { children: JSX.Element, allowedRoles: string[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-600">Loading authentication...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg shadow max-w-sm text-center">
          <h3 className="font-bold text-lg">Access Denied</h3>
          <p className="mt-2">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Dashboard Route */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['admin', 'employee']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardIndex />} />
          
          {/* Admin-only routes */}
          <Route
            path="/dashboard/suppliers"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <SuppliersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/customers"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CustomersPage />
              </ProtectedRoute>
            }
          />

          {/* Admin & Employee routes */}
          <Route
            path="/dashboard/products"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <ProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/incoming"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <IncomingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/expenses"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <ExpensesPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* 404 Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}