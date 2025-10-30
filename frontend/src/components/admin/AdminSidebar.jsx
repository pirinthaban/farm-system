import React from 'react';
import { Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  DirectionsCar as VehiclesIcon,
  Agriculture as BookingsIcon,
  Inventory as ProductsIcon,
  Payment as PaymentIcon
} from '@mui/icons-material';
import { Link, useLocation } from 'react-router-dom';

const DRAWER_WIDTH = 240;

const menuItems = [
  { text: 'Dashboard', icon: DashboardIcon, path: '/admin' },
  { text: 'Users', icon: PeopleIcon, path: '/admin/users' },
  { text: 'Vehicles', icon: VehiclesIcon, path: '/admin/vehicles' },
  { text: 'Products', icon: ProductsIcon, path: '/admin/products' },
  { text: 'Bookings', icon: BookingsIcon, path: '/admin/bookings' },
  { text: 'Payments', icon: PaymentIcon, path: '/admin/payments' }
];

const AdminSidebar = () => {
  const location = useLocation();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          top: '64px', // Height of AppBar
          height: 'calc(100% - 64px)'
        },
      }}
    >
      <Box sx={{ overflow: 'auto', mt: 2 }}>
        <List>
          {menuItems.map((item) => (
            <ListItem
              button
              key={item.text}
              component={Link}
              to={item.path}
              sx={{
                backgroundColor: location.pathname === item.path ? 'rgba(0, 0, 0, 0.08)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.12)',
                },
              }}
            >
              <ListItemIcon>
                <item.icon color={location.pathname === item.path ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText 
                primary={
                  <Typography
                    color={location.pathname === item.path ? 'primary' : 'textPrimary'}
                  >
                    {item.text}
                  </Typography>
                }
              />
            </ListItem>
          ))}
        </List>
      </Box>
    </Drawer>
  );
};

export default AdminSidebar;