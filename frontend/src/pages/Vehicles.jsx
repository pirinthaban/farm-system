import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Button,
  MenuItem,
  Box,
} from '@mui/material';
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { vehicleService, bookingService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const vehicleSchema = Yup.object().shape({
  vehicle_type: Yup.string().required('Required'),
  capacity: Yup.number().positive('Must be positive').required('Required'),
  rent_price: Yup.number().positive('Must be positive').required('Required'),
  image: Yup.mixed(),
});

const Vehicles = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDates, setSelectedDates] = useState(null);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const response = await vehicleService.getAll();
      setVehicles(response.data);
    } catch (error) {
      toast.error('Failed to fetch vehicles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleAddVehicle = async (values, { resetForm }) => {
    try {
      if (editVehicle) {
        await vehicleService.update(editVehicle._id, values);
        toast.success('Vehicle updated successfully');
      } else {
        await vehicleService.add(values);
        toast.success('Vehicle added successfully');
      }
      fetchVehicles();
      setOpenDialog(false);
      setEditVehicle(null);
      resetForm();
    } catch (error) {
      toast.error(editVehicle ? 'Failed to update vehicle' : 'Failed to add vehicle');
    }
  };

  const handleEditClick = (vehicle) => {
    setEditVehicle(vehicle);
    setOpenDialog(true);
  };

  const [bookingDialog, setBookingDialog] = useState({ open: false, vehicle: null });
  const [bookingDates, setBookingDates] = useState({
    start_date: '',
    end_date: ''
  });

  const handleBookVehicle = async () => {
    try {
      if (!user || (user.role !== 'Farmer' && user.role !== 'Buyer')) {
        toast.error('Only farmers and buyers can book vehicles');
        return;
      }

      if (!bookingDates.start_date || !bookingDates.end_date) {
        toast.error('Please select booking dates');
        return;
      }

      const start = new Date(bookingDates.start_date);
      const end = new Date(bookingDates.end_date);

      // Validate dates
      if (start < new Date()) {
        toast.error('Cannot book for past dates');
        return;
      }
      
      if (start >= end) {
        toast.error('End date must be after start date');
        return;
      }

      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

      const bookingData = {
        vehicle: bookingDialog.vehicle._id,
        start_date: bookingDates.start_date,
        end_date: bookingDates.end_date,
        total_price: bookingDialog.vehicle.rent_price * days,
      };

      const response = await bookingService.create(bookingData);
      if (response.data) {
        toast.success('Vehicle booked successfully');
        setBookingDialog({ open: false, vehicle: null });
        setBookingDates({ start_date: '', end_date: '' });
        fetchVehicles();
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.message || 'Failed to book vehicle');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <PageHeader title="Vehicles" />
        {user?.role === 'VehicleOwner' && (
          <button
            onClick={() => setOpenDialog(true)}
            className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
          >
            <span className="material-icons">add</span>
            Add Vehicle
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => (
            <div key={vehicle._id} className="bg-white rounded-lg shadow-lg overflow-hidden transition-transform duration-200 hover:scale-105">
              {vehicle.image && (
                <div className="relative h-48">
                  <img
                    className="w-full h-full object-cover"
                    src={vehicle.image}
                    alt={vehicle.vehicle_type}
                  />
                </div>
              )}
              <div className="p-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{vehicle.vehicle_type}</h3>
                <p className="text-gray-600 mb-2">
                  Capacity: {vehicle.capacity} tons
                </p>
                <p className="text-lg font-bold text-primary mb-2">
                  ${vehicle.rent_price}<span className="text-sm font-normal text-gray-600">/day</span>
                </p>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`inline-flex px-2 py-1 text-xs rounded-full ${vehicle.status === 'Available' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {vehicle.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  Owner: {vehicle.owner?.name}
                </p>
              </div>
              <div className="px-4 pb-4 flex justify-end space-x-2">
                {(user?.role === 'Farmer' || user?.role === 'Buyer') && vehicle.status === 'Available' && (
                  <button
                    className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white transition-colors duration-200"
                    onClick={() => setBookingDialog({ open: true, vehicle })}
                  >
                    Book Now
                  </button>
                )}
                {user?.role === 'VehicleOwner' && vehicle.owner?._id === user._id && (
                  <button
                    className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary-dark text-white transition-colors duration-200"
                    onClick={() => handleEditClick(vehicle)}
                  >
                    Edit
                  </button>
                )}
              </div>
            </div>
        ))}
        </div>
      )}

      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)}
        className="rounded-lg"
      >
        <DialogTitle className="bg-gray-50 border-b">
          <h2 className="text-xl font-semibold">
            {editVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
          </h2>
        </DialogTitle>
        <Formik
          initialValues={editVehicle || {
            vehicle_type: '',
            capacity: '',
            rent_price: '',
            image: '',
          }}
          validationSchema={vehicleSchema}
          onSubmit={handleAddVehicle}
        >
          {({ values, errors, touched, handleChange, handleBlur }) => (
            <Form>
              <DialogContent className="space-y-4 p-4">
                <TextField
                  fullWidth
                  id="vehicle_type"
                  name="vehicle_type"
                  select
                  label="Vehicle Type"
                  value={values.vehicle_type}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.vehicle_type && Boolean(errors.vehicle_type)}
                  helperText={touched.vehicle_type && errors.vehicle_type}
                  margin="dense"
                >
                  <MenuItem value="Truck">Truck</MenuItem>
                  <MenuItem value="Tractor">Tractor</MenuItem>
                  <MenuItem value="Pickup">Pickup</MenuItem>
                  <MenuItem value="Van">Van</MenuItem>
                </TextField>
                <TextField
                  fullWidth
                  id="capacity"
                  name="capacity"
                  label="Capacity (tons)"
                  type="number"
                  value={values.capacity}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.capacity && Boolean(errors.capacity)}
                  helperText={touched.capacity && errors.capacity}
                  margin="dense"
                />
                <TextField
                  fullWidth
                  id="rent_price"
                  name="rent_price"
                  label="Rent Price per Day"
                  type="number"
                  value={values.rent_price}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.rent_price && Boolean(errors.rent_price)}
                  helperText={touched.rent_price && errors.rent_price}
                  margin="dense"
                />
                <Box sx={{ mt: 2 }}>
                  <input
                    accept="image/*"
                    id="image"
                    name="image"
                    type="file"
                    onChange={(event) => {
                      const file = event.currentTarget.files[0];
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        handleChange({
                          target: {
                            name: 'image',
                            value: reader.result,
                          },
                        });
                      };
                      if (file) {
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="image">
                    <Button variant="outlined" component="span">
                      Upload Vehicle Image
                    </Button>
                  </label>
                  {values.image && (
                    <Box sx={{ mt: 2 }}>
                      <img
                        src={values.image}
                        alt="Preview"
                        style={{ maxWidth: '100%', maxHeight: '200px' }}
                      />
                    </Box>
                  )}
                </Box>
              </DialogContent>
              <DialogActions className="bg-gray-50 border-t p-4">
                <button
                  type="button"
                  onClick={() => {
                    setOpenDialog(false);
                    setEditVehicle(null);
                  }}
                  className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white transition-colors duration-200"
                >
                  {editVehicle ? 'Update' : 'Add'}
                </button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog 
        open={bookingDialog.open} 
        onClose={() => setBookingDialog({ open: false, vehicle: null })}
        className="rounded-lg"
      >
        <DialogTitle className="bg-gray-50 border-b">
          <h2 className="text-xl font-semibold">Book Vehicle</h2>
        </DialogTitle>
        <DialogContent className="p-6">
          {bookingDialog.vehicle && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {bookingDialog.vehicle.vehicle_type}
                </h3>
                <p className="text-lg font-bold text-primary">
                  ${bookingDialog.vehicle.rent_price}<span className="text-sm font-normal text-gray-600">/day</span>
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={bookingDates.start_date}
                    onChange={(e) => setBookingDates({ ...bookingDates, start_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={bookingDates.end_date}
                    onChange={(e) => setBookingDates({ ...bookingDates, end_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
              {bookingDates.start_date && bookingDates.end_date && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Price</p>
                  <p className="text-2xl font-bold text-primary">
                    ${bookingDialog.vehicle.rent_price *
                      Math.ceil(
                        (new Date(bookingDates.end_date) - new Date(bookingDates.start_date)) /
                          (1000 * 60 * 60 * 24)
                      )}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
        <DialogActions className="bg-gray-50 border-t p-4">
          <button
            type="button"
            onClick={() => setBookingDialog({ open: false, vehicle: null })}
            className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleBookVehicle}
            disabled={!bookingDates.start_date || !bookingDates.end_date}
            className={`px-4 py-2 rounded-lg transition-colors duration-200 ${!bookingDates.start_date || !bookingDates.end_date ? 'bg-gray-300 text-gray-600' : 'bg-primary hover:bg-primary-dark text-white'}`}
          >
            Book Now
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Vehicles;