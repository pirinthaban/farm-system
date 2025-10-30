const Payment = require('../models/Payment');
const ProductOrder = require('../models/ProductOrder');
const VehicleBooking = require('../models/VehicleBooking');

// @desc    Create new payment
// @route   POST /api/payments
// @access  Private
const makePayment = async (req, res) => {
  try {
    const { order, booking, amount, payment_method, card_details, upi_id, bank_name, transaction_id } = req.body;

    // Validate that either order or booking is provided, but not both
    if ((!order && !booking) || (order && booking)) {
      return res.status(400).json({ 
        message: 'Payment must be associated with either an order or a booking, but not both' 
      });
    }

    // Validate order/booking exists and belongs to user
    if (order) {
      const orderDoc = await ProductOrder.findById(order);
      if (!orderDoc) {
        return res.status(404).json({ message: 'Order not found' });
      }
      await orderDoc.populate('product');
      await orderDoc.populate('buyer');
      if (orderDoc.buyer._id.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Not authorized to pay for this order' });
      }
    }

    if (booking) {
      const bookingDoc = await VehicleBooking.findById(booking);
      if (!bookingDoc) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      await bookingDoc.populate('vehicle');
      await bookingDoc.populate('user');
      if (bookingDoc.user._id.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Not authorized to pay for this booking' });
      }
    }

    const payment = await Payment.create({
      user: req.user._id,
      order,
      booking,
      amount,
      payment_method,
      card_details,
      upi_id,
      bank_name,
      transaction_id,
      status: 'Completed',
      payment_date: new Date()
    });

    // Update order/booking status if payment is successful
    if (order) {
      await ProductOrder.findByIdAndUpdate(order, { 
        status: 'Confirmed',
        payment: payment._id
      });
    }
    if (booking) {
      await VehicleBooking.findByIdAndUpdate(booking, { 
        status: 'Confirmed',
        payment: payment._id
      });
    }

    await payment.populate([
      { path: 'user', select: 'name email' },
      { 
        path: 'order',
        populate: { path: 'product', select: 'product_name price_per_unit' }
      },
      {
        path: 'booking',
        populate: { path: 'vehicle', select: 'vehicle_type rent_price' }
      }
    ]);

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private (Admin)
const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('user', 'name email')
      .populate({
        path: 'order',
        populate: { path: 'product', select: 'product_name price_per_unit' }
      })
      .populate({
        path: 'booking',
        populate: { path: 'vehicle', select: 'vehicle_type rent_price' }
      })
      .sort({ payment_date: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's own payments
// @route   GET /api/payments/mine
// @access  Private
const getMyPayments = async (req, res) => {
  try {
    let payments = await Payment.find({ user: req.user._id }).sort({ payment_date: -1 });
    
    await Payment.populate(payments, [
      { path: 'user', select: 'name email' },
      { 
        path: 'order',
        populate: { path: 'product', select: 'product_name price_per_unit' }
      },
      {
        path: 'booking',
        populate: { path: 'vehicle', select: 'vehicle_type rent_price' }
      }
    ]);

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Private (Admin or payment owner)
const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate([
      { path: 'user', select: 'name email' },
      { 
        path: 'order',
        populate: { path: 'product', select: 'product_name price_per_unit' }
      },
      {
        path: 'booking',
        populate: { path: 'vehicle', select: 'vehicle_type rent_price' }
      }
    ]);
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    // Check authorization
    if (req.user.role !== 'Admin' && payment.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this payment' });
    }
    
    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Private (Admin only)
const deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    // Only admins can delete payments
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only admins can delete payments' });
    }
    
    // Reset order/booking status if payment is deleted
    if (payment.order) {
      await ProductOrder.findByIdAndUpdate(payment.order, { 
        status: 'Pending',
        payment: null
      });
    }
    if (payment.booking) {
      await VehicleBooking.findByIdAndUpdate(payment.booking, { 
        status: 'Pending',
        payment: null
      });
    }
    
    await Payment.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Payment removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { makePayment, getPayments, getMyPayments, getPaymentById, deletePayment };