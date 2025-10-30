import React from 'react';
import { Paper, Typography, Box } from '@mui/material';

const PageHeader = ({ title, subtitle, icon: Icon, color = 'primary' }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        mb: 3,
        background: `linear-gradient(45deg, ${color}.main 30%, ${color}.dark 90%)`,
        color: 'white',
        borderRadius: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {Icon && (
          <Box
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              p: 1,
              borderRadius: '50%',
            }}
          >
            <Icon sx={{ fontSize: 32 }} />
          </Box>
        )}
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>
    </Paper>
  );
};

export default PageHeader;