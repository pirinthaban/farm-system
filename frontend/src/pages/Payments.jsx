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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
} from '@mui/material';
import { toast } from 'react-toastify';
import { paymentService, orderService, bookingService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Payments = () => {
  const { user } = useAuth();
  
  // State management
  const [payments, setPayments] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [cardDetails, setCardDetails] = useState({
    cardHolder: '',
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  });
  const [upiId, setUpiId] = useState('');
  const [bank, setBank] = useState('');

  const fetchData = async () => {
    try {
      // Get payments based on user role
      const paymentsRes = await paymentService.getMine();
      setPayments(paymentsRes.data);

      // Initialize empty arrays for orders and bookings
      setPendingOrders([]);
      setPendingBookings([]);

      // Get pending orders/bookings based on user role
      if (user?.role === 'Buyer') {
        const ordersRes = await orderService.getAll();
        const filteredOrders = ordersRes.data.filter(order => 
          order.status === 'Pending' && order.buyer._id.toString() === user._id.toString()
        );
        setPendingOrders(filteredOrders);
      }
      
      if (user?.role === 'Farmer') {
        const bookingsRes = await bookingService.getAll();
        const filteredBookings = bookingsRes.data.filter(booking => 
          booking.status === 'Pending' && booking.user._id.toString() === user._id.toString()
        );
        setPendingBookings(filteredBookings);
      }
    } catch (error) {
      console.error('Payment fetch error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch payment data');
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const validatePaymentDetails = () => {
    if (paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') {
      if (!cardDetails.cardHolder || !cardDetails.cardNumber || !cardDetails.expiryMonth || 
          !cardDetails.expiryYear || !cardDetails.cvv) {
        toast.error('Please fill all card details');
        return false;
      }
      if (cardDetails.cardNumber.length !== 16) {
        toast.error('Invalid card number');
        return false;
      }
      if (cardDetails.cvv.length !== 3) {
        toast.error('Invalid CVV');
        return false;
      }
    } else if (paymentMethod === 'UPI' && !upiId) {
      toast.error('Please enter UPI ID');
      return false;
    } else if (paymentMethod === 'Net Banking' && !bank) {
      toast.error('Please select a bank');
      return false;
    }
    return true;
  };

  const handlePayment = async () => {
    try {
      if (!validatePaymentDetails()) {
        return;
      }

      let paymentDetails = {
        amount: selectedItem.total_price,
        payment_method: paymentMethod,
        ...(selectedItem.product ? { order: selectedItem._id } : { booking: selectedItem._id }),
      };

      // Add payment method specific details
      if (paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') {
        paymentDetails.card_details = {
          card_holder: cardDetails.cardHolder,
          card_number: cardDetails.cardNumber.slice(-4),
          expiry_date: `${cardDetails.expiryMonth}/${cardDetails.expiryYear}`,
          card_type: cardDetails.cardNumber.startsWith('4') ? 'Visa' : 
                    cardDetails.cardNumber.startsWith('5') ? 'MasterCard' :
                    cardDetails.cardNumber.startsWith('3') ? 'American Express' : 'RuPay'
        };
      } else if (paymentMethod === 'UPI') {
        paymentDetails.upi_id = upiId;
      } else if (paymentMethod === 'Net Banking') {
        paymentDetails.bank_name = bank;
      }

      // Generate a unique transaction ID
      paymentDetails.transaction_id = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9);

      await paymentService.create(paymentDetails);
      toast.success('Payment successful');
      handleCloseDialog();
      fetchData();
    } catch (error) {
      toast.error('Payment failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedItem(null);
    setPaymentMethod('');
    setCardDetails({
      cardHolder: '',
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: ''
    });
    setUpiId('');
    setBank('');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Failed':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Payments
      </Typography>

      {(user?.role === 'Buyer' || user?.role === 'Farmer') && (
        <>
          <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
            Pending Payments
          </Typography>
          <TableContainer component={Paper} sx={{ mb: 4 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell>Details</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pendingOrders.map((order) => (
                  <TableRow key={`order-${order._id}`}>
                    <TableCell>Product Order</TableCell>
                    <TableCell>
                      {order.product?.product_name}
                      <br />
                      Quantity: {order.quantity}
                    </TableCell>
                    <TableCell>${order.total_price}</TableCell>
                    <TableCell>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => {
                          setSelectedItem(order);
                          setOpenDialog(true);
                        }}
                      >
                        Pay Now
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {pendingBookings.map((booking) => (
                  <TableRow key={`booking-${booking._id}`}>
                    <TableCell>Vehicle Booking</TableCell>
                    <TableCell>
                      {booking.vehicle?.vehicle_type}
                      <br />
                      Duration: {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>${booking.total_price}</TableCell>
                    <TableCell>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => {
                          setSelectedItem(booking);
                          setOpenDialog(true);
                        }}
                      >
                        Pay Now
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      <Typography variant="h6" gutterBottom>
        {user?.role === 'Admin' ? 'All Payments' : 'My Payment History'}
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Details</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Method</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {payments.map((payment) => (
              <TableRow key={payment._id}>
                <TableCell>
                  {new Date(payment.payment_date).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  {payment.order ? 'Product Order' : 'Vehicle Booking'}
                </TableCell>
                <TableCell>
                  {payment.order ? (
                    <>
                      {payment.order.product?.product_name}
                      <br />
                      Quantity: {payment.order.quantity}
                    </>
                  ) : (
                    <>
                      {payment.booking.vehicle?.vehicle_type}
                      <br />
                      Duration: {new Date(payment.booking.start_date).toLocaleDateString()} - {new Date(payment.booking.end_date).toLocaleDateString()}
                    </>
                  )}
                </TableCell>
                <TableCell>${payment.amount}</TableCell>
                <TableCell>{payment.payment_method}</TableCell>
                <TableCell>
                  <Chip
                    label={payment.status}
                    color={getStatusColor(payment.status)}
                    size="small"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Make Payment</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body1" gutterBottom>
              Amount to Pay: ${selectedItem?.total_price}
            </Typography>
            <TextField
              select
              fullWidth
              label="Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              sx={{ mt: 2 }}
            >
              <MenuItem value="Cash">Cash</MenuItem>
              <MenuItem value="Credit Card">Credit Card</MenuItem>
              <MenuItem value="Debit Card">Debit Card</MenuItem>
              <MenuItem value="UPI">UPI</MenuItem>
              <MenuItem value="Net Banking">Net Banking</MenuItem>
            </TextField>
            {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
              <>
                <TextField
                  fullWidth
                  label="Card Holder Name"
                  sx={{ mt: 2 }}
                  value={cardDetails.cardHolder}
                  onChange={(e) => setCardDetails({ ...cardDetails, cardHolder: e.target.value })}
                />
                <TextField
                  fullWidth
                  label="Card Number"
                  sx={{ mt: 2 }}
                  value={cardDetails.cardNumber}
                  inputProps={{ maxLength: 16 }}
                  onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                />
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <TextField
                    label="Expiry Month"
                    select
                    sx={{ width: '50%' }}
                    value={cardDetails.expiryMonth}
                    onChange={(e) => setCardDetails({ ...cardDetails, expiryMonth: e.target.value })}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                      <MenuItem key={month} value={month.toString().padStart(2, '0')}>
                        {month.toString().padStart(2, '0')}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    label="Expiry Year"
                    select
                    sx={{ width: '50%' }}
                    value={cardDetails.expiryYear}
                    onChange={(e) => setCardDetails({ ...cardDetails, expiryYear: e.target.value })}
                  >
                    {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map((year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
                <TextField
                  fullWidth
                  label="CVV"
                  sx={{ mt: 2 }}
                  type="password"
                  value={cardDetails.cvv}
                  inputProps={{ maxLength: 3 }}
                  onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                />
              </>
            )}
            {paymentMethod === 'UPI' && (
              <TextField
                fullWidth
                label="UPI ID"
                sx={{ mt: 2 }}
                value={upiId}
                placeholder="example@upi"
                onChange={(e) => setUpiId(e.target.value)}
              />
            )}
            {paymentMethod === 'Net Banking' && (
              <TextField
                select
                fullWidth
                label="Select Bank"
                sx={{ mt: 2 }}
                value={bank}
                onChange={(e) => setBank(e.target.value)}
              >
                <MenuItem value="SBI">State Bank of India</MenuItem>
                <MenuItem value="HDFC">HDFC Bank</MenuItem>
                <MenuItem value="ICICI">ICICI Bank</MenuItem>
                <MenuItem value="Axis">Axis Bank</MenuItem>
                <MenuItem value="PNB">Punjab National Bank</MenuItem>
              </TextField>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handlePayment}
            disabled={!paymentMethod}
          >
            Confirm Payment
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Payments;