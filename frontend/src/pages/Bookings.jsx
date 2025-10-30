import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
} from '@mui/material';
import { toast } from 'react-toastify';
import { bookingService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Bookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingService.getAll();
      setBookings(response.data);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      if (newStatus === 'Cancelled') {
        await bookingService.cancel(bookingId);
      } else {
        await bookingService.update(bookingId, { status: newStatus });
      }
      toast.success(newStatus === 'Cancelled' ? 'Booking cancelled successfully' : 'Booking status updated successfully');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update booking status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'warning';
      case 'Confirmed':
        return 'primary';
      case 'Completed':
        return 'success';
      case 'Cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader title="Vehicle Bookings" />
      {loading ? (
        <LoadingSpinner />
      ) : (
      <TableContainer component={Paper} className="shadow-lg rounded-lg overflow-hidden">
        <Table className="min-w-full">
          <TableHead className="bg-gray-50">
            <TableRow className="border-b">
              <TableCell>Booking Date</TableCell>
              <TableCell>Vehicle</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Total Price</TableCell>
              <TableCell>Status</TableCell>
              {(user?.role === 'VehicleOwner' || user?.role === 'Admin') && (
                <TableCell>Booked By</TableCell>
              )}
              {(user?.role === 'Farmer' || user?.role === 'Admin') && (
                <TableCell>Owner</TableCell>
              )}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking._id}>
                <TableCell>
                  {new Date(booking.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  {booking.vehicle?.vehicle_type}
                  <br />
                  Capacity: {booking.vehicle?.capacity} tons
                </TableCell>
                <TableCell>
                  {new Date(booking.start_date).toLocaleDateString()}
                  <br />
                  to
                  <br />
                  {new Date(booking.end_date).toLocaleDateString()}
                </TableCell>
                <TableCell>${booking.total_price}</TableCell>
                <TableCell>
                  <Chip
                    label={booking.status}
                    color={getStatusColor(booking.status)}
                    size="small"
                  />
                </TableCell>
                {(user?.role === 'VehicleOwner' || user?.role === 'Admin') && (
                  <TableCell>
                    {booking.user?.name}
                    <br />
                    {booking.user?.phone}
                  </TableCell>
                )}
                {(user?.role === 'Farmer' || user?.role === 'Admin') && (
                  <TableCell>
                    {booking.vehicle?.owner?.name}
                    <br />
                    {booking.vehicle?.owner?.phone}
                  </TableCell>
                )}
                <TableCell>
                  {((user?.role === 'VehicleOwner' &&
                    booking.vehicle?.owner?._id === user._id) ||
                    user?.role === 'Admin') &&
                    booking.status === 'Pending' && (
                      <>
                        <Button
                          size="small"
                          color="primary"
                          onClick={() =>
                            handleUpdateStatus(booking._id, 'Confirmed')
                          }
                        >
                          Confirm
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          onClick={() =>
                            handleUpdateStatus(booking._id, 'Cancelled')
                          }
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                  {((user?.role === 'VehicleOwner' &&
                    booking.vehicle?.owner?._id === user._id) ||
                    user?.role === 'Admin') &&
                    booking.status === 'Confirmed' && (
                      <Button
                        size="small"
                        color="success"
                        onClick={() =>
                          handleUpdateStatus(booking._id, 'Completed')
                        }
                      >
                        Mark Completed
                      </Button>
                    )}
                  {(booking.user?._id === user._id || // User who made the booking
                    (user?.role === 'VehicleOwner' && booking.vehicle?.owner?._id === user._id) || // Vehicle owner
                    user?.role === 'Admin') && // Admin
                    booking.status === 'Pending' && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() =>
                          handleUpdateStatus(booking._id, 'Cancelled')
                        }
                      >
                        Cancel Booking
                      </Button>
                    )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      )}
    </div>
  );
};

export default Bookings;