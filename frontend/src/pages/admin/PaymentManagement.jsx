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
  TextField,
} from '@mui/material';
import {
  Edit,
  Delete,
  Payment,
  Person,
  AttachMoney,
  Save,
  Cancel,
  CheckCircle,
  Schedule,
  Error,
  CreditCard,
  AccountBalanceWallet,
  MonetizationOn,
} from '@mui/icons-material';
import { paymentService } from '../../services/api';
import { toast } from 'react-toastify';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getAll();
      setPayments(response.data);
    } catch (error) {
      toast.error('Failed to fetch payments');
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditPayment = (payment) => {
    setSelectedPayment(payment);
    setEditDialogOpen(true);
  };

  const handleDeletePayment = (payment) => {
    setSelectedPayment(payment);
    setDeleteDialogOpen(true);
  };

  const handleSavePayment = async (values, { setSubmitting }) => {
    try {
      if (selectedPayment) {
        await paymentService.update(selectedPayment._id, values);
        setSnackbar({ open: true, message: 'Payment updated successfully!', severity: 'success' });
      }
      setEditDialogOpen(false);
      setSelectedPayment(null);
      fetchPayments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save payment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await paymentService.delete(selectedPayment._id);
      setSnackbar({ open: true, message: 'Payment deleted successfully!', severity: 'success' });
      setDeleteDialogOpen(false);
      setSelectedPayment(null);
      fetchPayments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete payment');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: 'warning',
      Completed: 'success',
      Failed: 'error',
      Refunded: 'info'
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending': return <Schedule />;
      case 'Completed': return <CheckCircle />;
      case 'Failed': return <Error />;
      case 'Refunded': return <MonetizationOn />;
      default: return <Payment />;
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method?.toLowerCase()) {
      case 'card': return <CreditCard />;
      case 'paypal': return <AccountBalanceWallet />;
      case 'bank_transfer': return <MonetizationOn />;
      default: return <Payment />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateTotalRevenue = () => {
    return payments
      .filter(p => p.status === 'Completed')
      .reduce((total, payment) => total + payment.amount, 0);
  };

  const paymentSchema = Yup.object().shape({
    status: Yup.string().required('Status is required'),
    payment_method: Yup.string().required('Payment method is required'),
  });

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Payment Management
        </Typography>
        <Typography variant="subtitle1" color="textSecondary">
          Monitor and manage all payments in the system
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Total Payments</Typography>
              <Typography variant="h3" fontWeight="bold">{payments.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Total Revenue</Typography>
              <Typography variant="h3" fontWeight="bold">${calculateTotalRevenue()}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Pending</Typography>
              <Typography variant="h3" fontWeight="bold">
                {payments.filter(p => p.status === 'Pending').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Failed</Typography>
              <Typography variant="h3" fontWeight="bold">
                {payments.filter(p => p.status === 'Failed').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper elevation={3} sx={{ borderRadius: 2 }}>
        <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
          <Typography variant="h6" fontWeight="600">
            All Payments ({payments.length})
          </Typography>
        </Box>

        <TableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Transaction ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Payment Method</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Transaction ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment._id} hover sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={600}>
                      #{payment._id.slice(-8).toUpperCase()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '0.8rem',
                        }}
                      >
                        👤
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {payment.user?.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {payment.user?.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="h6" fontWeight={600} color="primary">
                      ${payment.amount}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      {getPaymentMethodIcon(payment.payment_method)}
                      <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                        {payment.payment_method?.replace('_', ' ')}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace">
                      {payment.transaction_id || 'N/A'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatDate(payment.payment_date)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      icon={getStatusIcon(payment.status)}
                      label={payment.status}
                      color={getStatusColor(payment.status)}
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" gap={1} justifyContent="center">
                      <Tooltip title="Edit Payment">
                        <IconButton
                          color="primary"
                          onClick={() => handleEditPayment(payment)}
                          size="small"
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Payment">
                        <IconButton
                          color="error"
                          onClick={() => handleDeletePayment(payment)}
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

      {/* Edit Payment Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Payment</DialogTitle>
        <Formik
          initialValues={{
            status: selectedPayment?.status || 'Pending',
            payment_method: selectedPayment?.payment_method || 'card',
            transaction_id: selectedPayment?.transaction_id || '',
          }}
          validationSchema={paymentSchema}
          onSubmit={handleSavePayment}
          enableReinitialize
        >
          {({ values, errors, touched, handleChange, isSubmitting }) => (
            <Form>
              <DialogContent>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Payment ID: #{selectedPayment?._id?.slice(-8).toUpperCase()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Customer: {selectedPayment?.user?.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Amount: ${selectedPayment?.amount}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <FormControl fullWidth error={touched.status && !!errors.status}>
                    <InputLabel>Status</InputLabel>
                    <Select
                      name="status"
                      value={values.status}
                      onChange={handleChange}
                      label="Status"
                    >
                      <MenuItem value="Pending">🕐 Pending</MenuItem>
                      <MenuItem value="Completed">✅ Completed</MenuItem>
                      <MenuItem value="Failed">❌ Failed</MenuItem>
                      <MenuItem value="Refunded">💰 Refunded</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl fullWidth error={touched.payment_method && !!errors.payment_method}>
                    <InputLabel>Payment Method</InputLabel>
                    <Select
                      name="payment_method"
                      value={values.payment_method}
                      onChange={handleChange}
                      label="Payment Method"
                    >
                      <MenuItem value="card">💳 Credit/Debit Card</MenuItem>
                      <MenuItem value="paypal">🅿️ PayPal</MenuItem>
                      <MenuItem value="bank_transfer">🏦 Bank Transfer</MenuItem>
                      <MenuItem value="cash">💵 Cash</MenuItem>
                    </Select>
                  </FormControl>

                  <TextField
                    name="transaction_id"
                    label="Transaction ID"
                    value={values.transaction_id}
                    onChange={handleChange}
                    fullWidth
                    placeholder="Enter transaction ID"
                  />
                </Box>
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
                    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                    },
                  }}
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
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
            Are you sure you want to delete payment "#{selectedPayment?._id?.slice(-8).toUpperCase()}"? This action cannot be undone.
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

export default PaymentManagement;