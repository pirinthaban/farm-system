import React from 'react';
import { Card, CardContent, Typography, Box, IconButton } from '@mui/material';
import { cardStyles } from '../../styles/theme';

const StatsCard = ({
  icon: Icon,
  title,
  value,
  color,
  onClick,
  gradient = false,
}) => {
  return (
    <Card
      sx={{
        ...cardStyles.base,
        cursor: onClick ? 'pointer' : 'default',
      }}
      onClick={onClick}
    >
      <Box
        sx={{
          p: 2,
          background: gradient
            ? `linear-gradient(45deg, ${color}.main 30%, ${color}.dark 90%)`
            : color.main,
          color: 'white',
          borderRadius: '8px 8px 0 0',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <IconButton
          sx={{
            bgcolor: 'rgba(255, 255, 255, 0.2)',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' },
          }}
        >
          <Icon />
        </IconButton>
        <Typography variant="h6">{title}</Typography>
      </Box>
      <CardContent sx={{ textAlign: 'center', py: 3 }}>
        <Typography
          variant="h3"
          sx={{
            color: color.main,
            fontWeight: 'bold',
            animation: 'pulse 2s infinite',
          }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default StatsCard;