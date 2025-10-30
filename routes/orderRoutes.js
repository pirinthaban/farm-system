const express = require('express');
const router = express.Router();
const { createOrder, getOrders, updateOrderStatus, getOrderById, deleteOrder } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createOrder);
router.get('/', protect, getOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id', protect, updateOrderStatus);
router.delete('/:id', protect, deleteOrder); // Admin only

module.exports = router;