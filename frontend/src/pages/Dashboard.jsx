import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Paper, 
  Button, 
  Card, 
  CardContent, 
  IconButton,
  Avatar,
  Chip,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShoppingCart as ProductIcon,
  LocalShipping as VehicleIcon,
  Receipt as OrderIcon,
  EventNote as BookingIcon,
  Person as UserIcon,
  Agriculture as FarmerIcon,
  Store as BuyerIcon,
  DirectionsCar as VehicleOwnerIcon,
  TrendingUp,
  MonetizationOn,
  Notifications,
  CheckCircle,
  Pending,
  Cancel,
  Schedule,
  Assessment,
  Dashboard as DashboardIcon,
} from '@mui/icons-material';
import { roleColors, cardStyles, animations } from '../styles/theme';
import {
  productService,
  vehicleService,
  orderService,
  bookingService,
} from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    products: [],
    vehicles: [],
    orders: [],
    bookings: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [products, vehicles, orders, bookings] = await Promise.all([
        productService.getAll(),
        vehicleService.getAll(),
        orderService.getAll(),
        bookingService.getAll(),
      ]);

      setStats({
        products: products.data,
        vehicles: vehicles.data,
        orders: orders.data,
        bookings: bookings.data,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
      case 'Confirmed':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const StatCard = ({ title, value, icon, color, onClick, subtitle, trend, loading }) => (
    <Card 
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
        '&:hover': onClick ? {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
        } : {},
        borderRadius: 3,
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: '1px solid rgba(0, 0, 0, 0.05)',
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Avatar
            sx={{
              bgcolor: color,
              width: 56,
              height: 56,
              background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
              boxShadow: `0 8px 24px ${color}40`,
            }}
          >
            {icon}
          </Avatar>
          {trend && (
            <Chip
              icon={<TrendingUp />}
              label={trend}
              color="success"
              size="small"
              variant="outlined"
            />
          )}
        </Box>
        
        {loading ? (
          <Box>
            <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />
            <Typography variant="h4" color="text.secondary">--</Typography>
          </Box>
        ) : (
          <Typography 
            variant="h3" 
            fontWeight="bold" 
            color={color}
            sx={{ 
              background: `linear-gradient(135deg, ${color} 0%, ${color}aa 100%)`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1,
            }}
          >
            {value}
          </Typography>
        )}
        
        <Typography variant="h6" color="text.primary" fontWeight={600} mb={1}>
          {title}
        </Typography>
        
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  const RecentActivity = ({ title, items, emptyMessage }) => (
    <Card sx={{ borderRadius: 3, height: '100%' }}>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ p: 3, pb: 1 }}>
          <Typography variant="h6" fontWeight={600} display="flex" alignItems="center" gap={1}>
            <Notifications color="primary" />
            {title}
          </Typography>
        </Box>
        <Divider />
        <List sx={{ maxHeight: 300, overflow: 'auto' }}>
          {items.length > 0 ? (
            items.slice(0, 5).map((item, index) => (
              <ListItem key={index} divider={index < items.length - 1}>
                <ListItemIcon>
                  <Badge 
                    color={getStatusColor(item.status)} 
                    variant="dot"
                    sx={{ 
                      '& .MuiBadge-dot': { 
                        width: 12, 
                        height: 12, 
                        borderRadius: '50%' 
                      } 
                    }}
                  >
                    {item.icon}
                  </Badge>
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  secondary={item.subtitle}
                  primaryTypographyProps={{ fontWeight: 500 }}
                />
                <Chip 
                  label={item.status} 
                  color={getStatusColor(item.status)}
                  size="small"
                  variant="outlined"
                />
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText 
                primary={emptyMessage}
                sx={{ textAlign: 'center', color: 'text.secondary' }}
              />
            </ListItem>
          )}
        </List>
      </CardContent>
    </Card>
  );

  const renderFarmerDashboard = () => {
    const myProducts = stats.products.filter(p => p.farmer?._id === user._id);
    const myOrders = stats.orders.filter(o => o.product?.farmer === user._id);
    const myBookings = stats.bookings.filter(b => b.user._id === user._id);
    const totalRevenue = myOrders.reduce((sum, order) => sum + (order.total_price || 0), 0);

    const recentOrders = myOrders.map(order => ({
      title: `Order for ${order.product?.product_name}`,
      subtitle: `${order.quantity} units - $${order.total_price}`,
      status: order.status,
      icon: <OrderIcon />,
    }));

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="My Products"
            value={myProducts.length}
            icon={<ProductIcon />}
            color="#10b981"
            onClick={() => navigate('/products')}
            subtitle="Active products"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Orders"
            value={myOrders.length}
            icon={<OrderIcon />}
            color="#3b82f6"
            onClick={() => navigate('/orders')}
            subtitle="All time orders"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Vehicle Bookings"
            value={myBookings.length}
            icon={<VehicleIcon />}
            color="#8b5cf6"
            onClick={() => navigate('/vehicles')}
            subtitle="Transportation booked"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Revenue"
            value={`$${totalRevenue.toFixed(2)}`}
            icon={<MonetizationOn />}
            color="#f59e0b"
            subtitle="From all orders"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={8}>
          <RecentActivity
            title="Recent Orders"
            items={recentOrders}
            emptyMessage="No recent orders"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>
                <Assessment color="primary" sx={{ mr: 1 }} />
                Quick Stats
              </Typography>
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">
                  Active Products
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(myProducts.filter(p => p.quantity_available > 0).length / Math.max(myProducts.length, 1)) * 100}
                  sx={{ height: 8, borderRadius: 4, mt: 1 }}
                />
              </Box>
              <Box mb={2}>
                <Typography variant="body2" color="text.secondary">
                  Confirmed Orders
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(myOrders.filter(o => o.status === 'Confirmed').length / Math.max(myOrders.length, 1)) * 100}
                  color="success"
                  sx={{ height: 8, borderRadius: 4, mt: 1 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const renderBuyerDashboard = () => {
    const myOrders = stats.orders.filter(o => o.buyer._id === user._id);
    const availableProducts = stats.products.filter(p => p.quantity_available > 0);
    const totalSpent = myOrders.reduce((sum, order) => sum + (order.total_price || 0), 0);

    const recentOrders = myOrders.map(order => ({
      title: `${order.product?.product_name}`,
      subtitle: `${order.quantity} units - $${order.total_price}`,
      status: order.status,
      icon: <OrderIcon />,
    }));

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="My Orders"
            value={myOrders.length}
            icon={<OrderIcon />}
            color="#3b82f6"
            onClick={() => navigate('/orders')}
            subtitle="Total orders placed"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Available Products"
            value={availableProducts.length}
            icon={<ProductIcon />}
            color="#10b981"
            onClick={() => navigate('/products')}
            subtitle="Ready to order"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Spent"
            value={`$${totalSpent.toFixed(2)}`}
            icon={<MonetizationOn />}
            color="#f59e0b"
            subtitle="All time purchases"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Pending Orders"
            value={myOrders.filter(o => o.status === 'Pending').length}
            icon={<Schedule />}
            color="#ef4444"
            onClick={() => navigate('/orders')}
            subtitle="Awaiting confirmation"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12}>
          <RecentActivity
            title="Recent Orders"
            items={recentOrders}
            emptyMessage="No orders yet. Start shopping!"
          />
        </Grid>
      </Grid>
    );
  };

  const renderVehicleOwnerDashboard = () => {
    const myVehicles = stats.vehicles.filter(v => v.owner?._id === user._id);
    const myBookings = stats.bookings.filter(b => {
      const vehicle = stats.vehicles.find(v => v._id === b.vehicle);
      return vehicle?.owner === user._id;
    });
    const activeBookings = myBookings.filter(b => b.status === 'Confirmed');
    const totalEarnings = myBookings.reduce((sum, booking) => sum + (booking.total_price || 0), 0);

    const recentBookings = myBookings.map(booking => ({
      title: `Vehicle Booking`,
      subtitle: `${booking.vehicle?.vehicle_type} - $${booking.total_price}`,
      status: booking.status,
      icon: <BookingIcon />,
    }));

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="My Vehicles"
            value={myVehicles.length}
            icon={<VehicleIcon />}
            color="#8b5cf6"
            onClick={() => navigate('/vehicles')}
            subtitle="Registered vehicles"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Bookings"
            value={myBookings.length}
            icon={<BookingIcon />}
            color="#3b82f6"
            onClick={() => navigate('/bookings')}
            subtitle="All time bookings"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Active Bookings"
            value={activeBookings.length}
            icon={<CheckCircle />}
            color="#10b981"
            onClick={() => navigate('/bookings')}
            subtitle="Currently active"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Earnings"
            value={`$${totalEarnings.toFixed(2)}`}
            icon={<MonetizationOn />}
            color="#f59e0b"
            subtitle="From all bookings"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12}>
          <RecentActivity
            title="Recent Bookings"
            items={recentBookings}
            emptyMessage="No bookings yet"
          />
        </Grid>
      </Grid>
    );
  };

  const renderAdminDashboard = () => {
    const totalRevenue = [...stats.orders, ...stats.bookings].reduce((sum, item) => sum + (item.total_price || 0), 0);

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Products"
            value={stats.products.length}
            icon={<ProductIcon />}
            color="#10b981"
            onClick={() => navigate('/products')}
            subtitle="System-wide products"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Vehicles"
            value={stats.vehicles.length}
            icon={<VehicleIcon />}
            color="#8b5cf6"
            onClick={() => navigate('/vehicles')}
            subtitle="Registered vehicles"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Orders"
            value={stats.orders.length}
            icon={<OrderIcon />}
            color="#3b82f6"
            onClick={() => navigate('/orders')}
            subtitle="All orders"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Revenue"
            value={`$${totalRevenue.toFixed(2)}`}
            icon={<MonetizationOn />}
            color="#f59e0b"
            subtitle="Platform revenue"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <RecentActivity
            title="Recent Orders"
            items={stats.orders.slice(0, 5).map(order => ({
              title: `Order: ${order.product?.product_name}`,
              subtitle: `${order.quantity} units - $${order.total_price}`,
              status: order.status,
              icon: <OrderIcon />,
            }))}
            emptyMessage="No recent orders"
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <RecentActivity
            title="Recent Bookings"
            items={stats.bookings.slice(0, 5).map(booking => ({
              title: `Booking: ${booking.vehicle?.vehicle_type}`,
              subtitle: `$${booking.total_price}`,
              status: booking.status,
              icon: <BookingIcon />,
            }))}
            emptyMessage="No recent bookings"
          />
        </Grid>
      </Grid>
    );
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin':
        return <UserIcon sx={{ fontSize: 32 }} />;
      case 'Farmer':
        return <FarmerIcon sx={{ fontSize: 32 }} />;
      case 'Buyer':
        return <BuyerIcon sx={{ fontSize: 32 }} />;
      case 'VehicleOwner':
        return <VehicleOwnerIcon sx={{ fontSize: 32 }} />;
      default:
        return <DashboardIcon sx={{ fontSize: 32 }} />;
    }
  };

  const roleGradients = {
    Admin: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    Farmer: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    Buyer: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    VehicleOwner: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Welcome Header */}
      <Card
        sx={{
          mb: 4,
          background: roleGradients[user?.role] || roleGradients.Admin,
          borderRadius: 4,
          color: 'white',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 200,
            height: 200,
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            transform: 'translate(50%, -50%)',
          }}
        />
        <CardContent sx={{ p: 4, position: 'relative', zIndex: 1 }}>
          <Box display="flex" alignItems="center" gap={3}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
              }}
            >
              {getRoleIcon(user?.role)}
            </Avatar>
            <Box>
              <Typography variant="h3" fontWeight="bold" mb={1}>
                Welcome back, {user?.name}!
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9 }}>
                {user?.role} Dashboard • {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Dashboard Content */}
      <Box>
        {user?.role === 'Farmer' && renderFarmerDashboard()}
        {user?.role === 'Buyer' && renderBuyerDashboard()}
        {user?.role === 'VehicleOwner' && renderVehicleOwnerDashboard()}
        {user?.role === 'Admin' && renderAdminDashboard()}
      </Box>
    </Box>
  );
};

export default Dashboard;