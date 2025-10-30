import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '200px',
      }}
    >
      <CircularProgress 
        sx={{
          mb: 2,
          color: (theme) => theme.palette.primary.main,
        }}
      />
      <Typography
        variant="body1"
        color="textSecondary"
        sx={{ animation: 'pulse 2s infinite' }}
      >
        {message}
      </Typography>
    </Box>
  );
};

export default LoadingSpinner;