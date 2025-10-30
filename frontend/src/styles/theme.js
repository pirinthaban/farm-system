// Colors based on user roles
export const roleColors = {
  Admin: {
    light: '#ffebee',
    main: '#f44336',
    dark: '#d32f2f',
    gradient: 'linear-gradient(45deg, #f44336 30%, #d32f2f 90%)',
  },
  Farmer: {
    light: '#e8f5e9',
    main: '#4caf50',
    dark: '#388e3c',
    gradient: 'linear-gradient(45deg, #4caf50 30%, #388e3c 90%)',
  },
  Buyer: {
    light: '#fff3e0',
    main: '#ff9800',
    dark: '#f57c00',
    gradient: 'linear-gradient(45deg, #ff9800 30%, #f57c00 90%)',
  },
  VehicleOwner: {
    light: '#e3f2fd',
    main: '#2196f3',
    dark: '#1976d2',
    gradient: 'linear-gradient(45deg, #2196f3 30%, #1976d2 90%)',
  },
};

// Shared card styles
export const cardStyles = {
  base: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
    '&:hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
    },
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    padding: 2,
    borderRadius: '8px 8px 0 0',
  },
  content: {
    flexGrow: 1,
    padding: 2,
  },
  iconContainer: {
    borderRadius: '50%',
    width: 48,
    height: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 2,
  },
};

// Animation keyframes
export const animations = {
  fadeIn: {
    '@keyframes fadeIn': {
      from: {
        opacity: 0,
        transform: 'translateY(20px)',
      },
      to: {
        opacity: 1,
        transform: 'translateY(0)',
      },
    },
  },
  pulse: {
    '@keyframes pulse': {
      '0%': {
        transform: 'scale(1)',
      },
      '50%': {
        transform: 'scale(1.05)',
      },
      '100%': {
        transform: 'scale(1)',
      },
    },
  },
};