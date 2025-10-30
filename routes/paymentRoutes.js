const express = require('express');
const router = express.Router();
const { makePayment, getPayments, getMyPayments, getPaymentById, deletePayment } = require('../controllers/paymentController');
const { protect, admin } = require('../middleware/authMiddleware');

// Create new payment
router.post('/', protect, makePayment);

// Get all payments (admin only)
router.get('/', protect, admin, getPayments);

// Get user's own payments
router.get('/mine', protect, getMyPayments);

// Get payment by ID
router.get('/:id', protect, getPaymentById);

// Delete payment (admin only)
router.delete('/:id', protect, admin, deletePayment);

module.exports = router;