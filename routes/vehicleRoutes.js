const express = require('express');
const router = express.Router();
const { addVehicle, getVehicles, updateVehicleStatus, getVehicleById, deleteVehicle } = require('../controllers/vehicleController');
const { protect, vehicleOwner } = require('../middleware/authMiddleware');

// Apply vehicleOwner middleware to routes that require vehicle owner access
router.post('/', protect, vehicleOwner, addVehicle);
router.get('/', getVehicles);
router.get('/:id', getVehicleById);
router.put('/:id', protect, updateVehicleStatus); // Allow both vehicle owners and admins
router.delete('/:id', protect, deleteVehicle); // Allow both vehicle owners and admins

module.exports = router;