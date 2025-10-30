import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  IconButton,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Grid,
  Tooltip,
  Alert,
  Snackbar,
  Avatar,
} from '@mui/material';
import {
  Edit,
  Delete,
  Add,
  DirectionsCar,
  Person,
  AttachMoney,
  Save,
  Cancel,
  LocalShipping,
  Build,
} from '@mui/icons-material';
import { vehicleService } from '../../services/api';
import { toast } from 'react-toastify';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';

const vehicleSchema = Yup.object().shape({
  vehicle_type: Yup.string().required('Vehicle type is required'),
  capacity: Yup.number().positive('Capacity must be positive').required('Capacity is required'),
  rent_price: Yup.number().positive('Rent price must be positive').required('Rent price is required'),
  license_plate: Yup.string().required('License plate is required'),
  status: Yup.string().required('Status is required'),
});

const VehicleManagement = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const response = await vehicleService.getAll();
      setVehicles(response.data);
    } catch (error) {
      toast.error('Failed to fetch vehicles');
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setEditDialogOpen(true);
  };

  const handleDeleteVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setDeleteDialogOpen(true);
  };

  const handleSaveVehicle = async (values, { setSubmitting }) => {
    try {
      if (selectedVehicle) {
        await vehicleService.update(selectedVehicle._id, values);
        setSnackbar({ open: true, message: 'Vehicle updated successfully!', severity: 'success' });
      }
      setEditDialogOpen(false);
      setSelectedVehicle(null);
      fetchVehicles();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save vehicle');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await vehicleService.delete(selectedVehicle._id);
      setSnackbar({ open: true, message: 'Vehicle deleted successfully!', severity: 'success' });
      setDeleteDialogOpen(false);
      setSelectedVehicle(null);
      fetchVehicles();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete vehicle');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Available: 'success',
      Booked: 'warning',
      Maintenance: 'error',
      Inactive: 'default'
    };
    return colors[status] || 'default';
  };

  const getVehicleIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'truck': return '🚛';
      case 'tractor': return '🚜';
      case 'van': return '🚐';
      case 'pickup': return '🛻';
      default: return '🚗';
    }
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Vehicle Management
        </Typography>
        <Typography variant="subtitle1" color="textSecondary">
          Manage all vehicles in the system
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Total Vehicles</Typography>
              <Typography variant="h3" fontWeight="bold">{vehicles.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Available</Typography>
              <Typography variant="h3" fontWeight="bold">
                {vehicles.filter(v => v.status === 'Available').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Booked</Typography>
              <Typography variant="h3" fontWeight="bold">
                {vehicles.filter(v => v.status === 'Booked').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Maintenance</Typography>
              <Typography variant="h3" fontWeight="bold">
                {vehicles.filter(v => v.status === 'Maintenance').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper elevation={3} sx={{ borderRadius: 2 }}>
        <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
          <Typography variant="h6" fontWeight="600">
            All Vehicles ({vehicles.length})
          </Typography>
        </Box>

        <TableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Vehicle</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Owner</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Specifications</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Pricing</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vehicles.map((vehicle) => (
                <TableRow key={vehicle._id} hover sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.2rem',
                        }}
                      >
                        {getVehicleIcon(vehicle.vehicle_type)}
                      </Box>
                      <Box>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {vehicle.vehicle_type}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {vehicle.license_plate}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {vehicle.owner?.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {vehicle.owner?.email}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      Capacity: {vehicle.capacity} tons
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={vehicle.status}
                      color={getStatusColor(vehicle.status)}
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600} color="primary">
                      ${vehicle.rent_price}/day
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" gap={1} justifyContent="center">
                      <Tooltip title="Edit Vehicle">
                        <IconButton
                          color="primary"
                          onClick={() => handleEditVehicle(vehicle)}
                          size="small"
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Vehicle">
                        <IconButton
                          color="error"
                          onClick={() => handleDeleteVehicle(vehicle)}
                          size="small"
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Edit Vehicle Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Vehicle</DialogTitle>
        <Formik
          initialValues={{
            vehicle_type: selectedVehicle?.vehicle_type || '',
            capacity: selectedVehicle?.capacity || '',
            rent_price: selectedVehicle?.rent_price || '',
            license_plate: selectedVehicle?.license_plate || '',
            status: selectedVehicle?.status || 'Available',
          }}
          validationSchema={vehicleSchema}
          onSubmit={handleSaveVehicle}
          enableReinitialize
        >
          {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
            <Form>
              <DialogContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Vehicle Type</InputLabel>
                      <Select
                        name="vehicle_type"
                        value={values.vehicle_type}
                        onChange={handleChange}
                        label="Vehicle Type"
                      >
                        <MenuItem value="Truck">🚛 Truck</MenuItem>
                        <MenuItem value="Tractor">🚜 Tractor</MenuItem>
                        <MenuItem value="Van">🚐 Van</MenuItem>
                        <MenuItem value="Pickup">🛻 Pickup</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      name="capacity"
                      label="Capacity (tons)"
                      type="number"
                      value={values.capacity}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.capacity && Boolean(errors.capacity)}
                      helperText={touched.capacity && errors.capacity}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      name="rent_price"
                      label="Rent Price (per day)"
                      type="number"
                      value={values.rent_price}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.rent_price && Boolean(errors.rent_price)}
                      helperText={touched.rent_price && errors.rent_price}
                      InputProps={{
                        startAdornment: <AttachMoney color="action" />,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      name="license_plate"
                      label="License Plate"
                      value={values.license_plate}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.license_plate && Boolean(errors.license_plate)}
                      helperText={touched.license_plate && errors.license_plate}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        name="status"
                        value={values.status}
                        onChange={handleChange}
                        label="Status"
                      >
                        <MenuItem value="Available">✅ Available</MenuItem>
                        <MenuItem value="Booked">📅 Booked</MenuItem>
                        <MenuItem value="Maintenance">🔧 Maintenance</MenuItem>
                        <MenuItem value="Inactive">⛔ Inactive</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 3 }}>
                <Button 
                  onClick={() => setEditDialogOpen(false)}
                  startIcon={<Cancel />}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting}
                  startIcon={<Save />}
                  sx={{
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                    },
                  }}
                >
                  {isSubmitting ? 'Saving...' : 'Save Vehicle'}
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete vehicle "{selectedVehicle?.vehicle_type} - {selectedVehicle?.license_plate}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default VehicleManagement;