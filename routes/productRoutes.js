const express = require('express');
const router = express.Router();
const { addProduct, getProducts, updateProduct, getProductById, deleteProduct } = require('../controllers/productController');
const { protect, farmer } = require('../middleware/authMiddleware');

// Apply farmer middleware to routes that require farmer access
router.post('/', protect, farmer, addProduct);
router.get('/', getProducts);
router.get('/:id', getProductById);
router.put('/:id', protect, updateProduct); // Allow both farmers and admins
router.delete('/:id', protect, deleteProduct); // Allow both farmers and admins

module.exports = router;