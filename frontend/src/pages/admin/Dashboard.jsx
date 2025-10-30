import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
} from '@mui/material';
import { People, Agriculture, DirectionsCar, ShoppingCart } from '@mui/icons-material';
import { authService, bookingService, vehicleService, orderService } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    vehicles: 0,
    bookings: 0,
    orders: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Get statistics
        const [usersRes, vehiclesRes, bookingsRes, ordersRes] = await Promise.all([
          authService.getUsers(),
          vehicleService.getAll(),
          bookingService.getAll(),
          orderService.getAll(),
        ]);

        setStats({
          users: usersRes.data.length,
          vehicles: vehiclesRes.data.length,
          bookings: bookingsRes.data.length,
          orders: ordersRes.data.length,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, []);

  const statsCards = [
    { title: 'Total Users', value: stats.users, icon: People, color: '#4CAF50' },
    { title: 'Total Vehicles', value: stats.vehicles, icon: DirectionsCar, color: '#2196F3' },
    { title: 'Total Bookings', value: stats.bookings, icon: Agriculture, color: '#FF9800' },
    { title: 'Total Orders', value: stats.orders, icon: ShoppingCart, color: '#F44336' },
  ];

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" sx={{ mb: 4 }}>
        Admin Dashboard
      </Typography>
      <Grid container spacing={3}>
        {statsCards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Paper elevation={3} sx={{ height: '100%' }}>
              <Card>
                <CardContent>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      mb: 2,
                    }}
                  >
                    <card.icon sx={{ fontSize: 40, color: card.color }} />
                    <Typography variant="h4">{card.value}</Typography>
                  </Box>
                  <Typography variant="subtitle1" color="textSecondary">
                    {card.title}
                  </Typography>
                </CardContent>
              </Card>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default AdminDashboard;