import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Add response interceptor to handle errors
api.interceptors.response.use((response) => {
  return response;
}, (error) => {
  // Handle authentication errors
  if (error.response?.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
  
  // Handle validation errors
  if (error.response?.status === 400) {
    throw new Error(error.response.data.message || 'Validation failed');
  }
  
  // Handle payment specific errors
  if (error.response?.status === 402) {
    throw new Error('Payment failed: ' + (error.response.data.message || 'Payment could not be processed'));
  }

  // Handle authorization errors
  if (error.response?.status === 403) {
    throw new Error('Not authorized: ' + (error.response.data.message || 'You do not have permission to perform this action'));
  }

  return Promise.reject(error);
});

// Auth services
export const authService = {
  register: (userData) => api.post('/users/register', userData),
  login: (credentials) => api.post('/users/login', credentials),
  getUsers: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  updateUserStatus: (userId, status) => api.put(`/users/${userId}/status`, { status }),
};

// Vehicle services
export const vehicleService = {
  getAll: () => api.get('/vehicles'),
  getById: (id) => api.get(`/vehicles/${id}`),
  add: (vehicleData) => api.post('/vehicles', vehicleData),
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  delete: (id) => api.delete(`/vehicles/${id}`),
};

// Product services
export const productService = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  add: (productData) => api.post('/products', productData),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  createOrder: (orderData) => api.post('/orders', orderData),
};

// Booking services
export const bookingService = {
  getAll: () => api.get('/bookings'),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (bookingData) => api.post('/bookings', bookingData),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  updateStatus: (id, data) => api.put(`/bookings/${id}/status`, data),
  delete: (id) => api.delete(`/bookings/${id}`),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
};

// Order services
export const orderService = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  create: (orderData) => api.post('/orders', orderData),
  update: (id, data) => api.put(`/orders/${id}`, data),
  delete: (id) => api.delete(`/orders/${id}`),
};

// Payment services
export const paymentService = {
  getAll: () => api.get('/payments'),
  getById: (id) => api.get(`/payments/${id}`),
  getMine: () => api.get('/payments/mine'),
  create: (paymentData) => api.post('/payments', paymentData),
  update: (id, data) => api.put(`/payments/${id}`, data),
  delete: (id) => api.delete(`/payments/${id}`),
};