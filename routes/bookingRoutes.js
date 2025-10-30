const express = require('express');
const router = express.Router();
const { createBooking, getBookings, updateBookingStatus, cancelBooking, getBookingById, deleteBooking } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createBooking);
router.get('/', protect, getBookings);
router.get('/:id', protect, getBookingById);
router.put('/:id', protect, updateBookingStatus);
router.put('/:id/cancel', protect, cancelBooking);
router.delete('/:id', protect, deleteBooking); // Admin only

module.exports = router;