import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminDashboard from './Dashboard';
import UserManagement from './users/UserManagement';
import VehicleManagement from './VehicleManagement';
import ProductManagement from './ProductManagement';
import BookingManagement from './BookingManagement';
import PaymentManagement from './PaymentManagement';

const AdminLayout = () => {
  const { user } = useAuth();

  // Check if user is admin
  if (!user || user.role !== 'Admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <Box sx={{ display: 'flex', mt: 8 }}>
      <AdminSidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          ml: '240px', // Width of the sidebar
        }}
      >
        <Routes>
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/vehicles" element={<VehicleManagement />} />
          <Route path="/products" element={<ProductManagement />} />
          <Route path="/bookings" element={<BookingManagement />} />
          <Route path="/payments" element={<PaymentManagement />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Box>
    </Box>
  );
};

export default AdminLayout;