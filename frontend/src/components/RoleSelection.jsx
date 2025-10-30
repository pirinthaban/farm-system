import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
} from '@mui/material';
import {
  Agriculture as FarmerIcon,
  ShoppingCart as BuyerIcon,
  LocalShipping as VehicleOwnerIcon,
} from '@mui/icons-material';

const roles = [
  {
    value: 'Farmer',
    title: 'Farmer',
    icon: FarmerIcon,
    color: '#4CAF50',
    description: 'List and sell your farm products, rent vehicles for farming activities.',
    features: [
      'List farm products for sale',
      'Rent farming vehicles',
      'Manage product inventory',
      'Track sales and earnings'
    ]
  },
  {
    value: 'Buyer',
    title: 'Buyer',
    icon: BuyerIcon,
    color: '#FF9800',
    description: 'Purchase farm products directly from farmers.',
    features: [
      'Browse available products',
      'Place orders',
      'Track order status',
      'Manage payment history'
    ]
  },
  {
    value: 'VehicleOwner',
    title: 'Vehicle Owner',
    icon: VehicleOwnerIcon,
    color: '#2196F3',
    description: 'List your farming vehicles for rent.',
    features: [
      'List vehicles for rent',
      'Manage bookings',
      'Track rental income',
      'Update vehicle availability'
    ]
  }
];

const RoleSelection = ({ selectedRole, onRoleSelect }) => {
  return (
    <Grid container spacing={2}>
      {roles.map((role) => {
        const Icon = role.icon;
        return (
          <Grid item xs={12} md={4} key={role.value}>
            <Card 
              sx={{ 
                height: '100%',
                border: selectedRole === role.value ? `2px solid ${role.color}` : '2px solid transparent',
                '&:hover': {
                  borderColor: role.color,
                  transform: 'translateY(-4px)',
                  boxShadow: 3,
                },
                transition: 'all 0.3s ease'
              }}
            >
              <CardActionArea 
                onClick={() => onRoleSelect(role.value)}
                sx={{ height: '100%', p: 2 }}
              >
                <CardContent>
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    mb: 2,
                    color: role.color 
                  }}>
                    <Icon sx={{ fontSize: 40, mr: 1 }} />
                    <Typography variant="h6" component="div">
                      {role.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {role.description}
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    {role.features.map((feature, index) => (
                      <Typography 
                        key={index} 
                        variant="body2" 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center',
                          mb: 0.5,
                          '&:before': {
                            content: '"•"',
                            color: role.color,
                            mr: 1,
                            fontWeight: 'bold'
                          }
                        }}
                      >
                        {feature}
                      </Typography>
                    ))}
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default RoleSelection;