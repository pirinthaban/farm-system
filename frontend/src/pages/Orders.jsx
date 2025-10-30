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
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { toast } from 'react-toastify';
import { orderService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderService.getAll();
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await orderService.update(orderId, { status: newStatus });
      toast.success('Order status updated successfully');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'warning';
      case 'Confirmed':
        return 'primary';
      case 'Delivered':
        return 'success';
      case 'Cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader title="Orders" />
      
      {loading ? (
        <LoadingSpinner />
      ) : (
      <TableContainer component={Paper} className="shadow-lg rounded-lg overflow-hidden mt-6">
        <Table className="min-w-full">
          <TableHead className="bg-gray-50">
            <TableRow className="border-b">
              <TableCell>Order Date</TableCell>
              <TableCell>Product</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell>Total Price</TableCell>
              <TableCell>Status</TableCell>
              {(user?.role === 'Farmer' || user?.role === 'Admin') && (
                <TableCell>Buyer</TableCell>
              )}
              {(user?.role === 'Buyer' || user?.role === 'Admin') && (
                <TableCell>Farmer</TableCell>
              )}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order._id}>
                <TableCell>
                  {new Date(order.order_date).toLocaleDateString()}
                </TableCell>
                <TableCell>{order.product?.product_name}</TableCell>
                <TableCell>{order.quantity}</TableCell>
                <TableCell>${order.total_price}</TableCell>
                <TableCell>
                  <Chip
                    label={order.status}
                    color={getStatusColor(order.status)}
                    size="small"
                  />
                </TableCell>
                {(user?.role === 'Farmer' || user?.role === 'Admin') && (
                  <TableCell>
                    {order.buyer?.name}
                    <br />
                    {order.buyer?.phone}
                  </TableCell>
                )}
                {(user?.role === 'Buyer' || user?.role === 'Admin') && (
                  <TableCell>
                    {order.product?.farmer?.name}
                    <br />
                    {order.product?.farmer?.phone}
                  </TableCell>
                )}
                <TableCell>
                  {((user?.role === 'Farmer' &&
                    order.product?.farmer?._id === user._id) ||
                    user?.role === 'Admin') &&
                    order.status === 'Pending' && (
                      <>
                        <Button
                          size="small"
                          color="primary"
                          className="mr-2 bg-primary hover:bg-primary-dark text-white"
                          onClick={() =>
                            handleUpdateStatus(order._id, 'Confirmed')
                          }
                        >
                          Confirm
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          onClick={() =>
                            handleUpdateStatus(order._id, 'Cancelled')
                          }
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                  {((user?.role === 'Farmer' &&
                    order.product?.farmer?._id === user._id) ||
                    user?.role === 'Admin') &&
                    order.status === 'Confirmed' && (
                      <Button
                        size="small"
                        color="success"
                        onClick={() =>
                          handleUpdateStatus(order._id, 'Delivered')
                        }
                      >
                        Mark Delivered
                      </Button>
                    )}
                  {user?.role === 'Buyer' &&
                    order.buyer?._id === user._id &&
                    order.status === 'Pending' && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() =>
                          handleUpdateStatus(order._id, 'Cancelled')
                        }
                      >
                        Cancel Order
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

export default Orders;