import React from 'react';
import { Chip } from '@mui/material';

const StatusBadge = ({ status, variant = 'default' }) => {
  const getStatusColor = () => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'confirmed':
      case 'completed':
        return {
          bg: 'success',
          text: 'text-white',
        };
      case 'pending':
      case 'in progress':
        return {
          bg: 'warning',
          text: 'text-white',
        };
      case 'inactive':
      case 'cancelled':
      case 'failed':
        return {
          bg: 'error',
          text: 'text-white',
        };
      default:
        return {
          bg: 'default',
          text: 'text-gray-700',
        };
    }
  };

  const { bg, text } = getStatusColor();

  return (
    <Chip
      label={status}
      color={bg}
      size="small"
      className={`${text} font-medium`}
      sx={{
        '& .MuiChip-label': {
          px: 2,
        },
      }}
    />
  );
};

export default StatusBadge;