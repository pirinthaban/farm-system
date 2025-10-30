const Vehicle = require('../models/Vehicle');

// @desc    Add new vehicle
// @route   POST /api/vehicles
// @access  Private (Vehicle Owner)
const addVehicle = async (req, res) => {
  try {
    const { vehicle_type, capacity, rent_price, license_plate, image } = req.body;

    if (req.user.role !== 'VehicleOwner') {
      return res.status(403).json({ message: 'Only vehicle owners can add vehicles' });
    }

    const vehicle = await Vehicle.create({
      owner: req.user._id,
      vehicle_type,
      capacity,
      rent_price,
      license_plate,
      image,
      status: 'Available'
    });

    await vehicle.populate('owner', 'name email phone');
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all vehicles
// @route   GET /api/vehicles
// @access  Public
const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find().populate('owner', 'name email phone');
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
// @access  Private (Vehicle Owner or Admin)
const updateVehicleStatus = async (req, res) => {
  try {
    const { vehicle_type, capacity, rent_price, status, license_plate, image } = req.body;
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Check if user is a vehicle owner or admin
    if (req.user.role !== 'VehicleOwner' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only vehicle owners or admins can update vehicles' });
    }

    // Check if user owns this vehicle (unless admin)
    if (req.user.role !== 'Admin' && vehicle.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this vehicle' });
    }

    // Update all fields if provided
    vehicle.vehicle_type = vehicle_type || vehicle.vehicle_type;
    vehicle.capacity = capacity || vehicle.capacity;
    vehicle.rent_price = rent_price || vehicle.rent_price;
    vehicle.status = status || vehicle.status;
    vehicle.license_plate = license_plate || vehicle.license_plate;
    if (image) {
      vehicle.image = image;
    }

    const updatedVehicle = await vehicle.save();
    await updatedVehicle.populate('owner', 'name email phone');
    res.json(updatedVehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get vehicle by ID
// @route   GET /api/vehicles/:id
// @access  Public
const getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('owner', 'name email phone');
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }
    
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private (Vehicle Owner or Admin)
const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }
    
    // Check if user is a vehicle owner or admin
    if (req.user.role !== 'VehicleOwner' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only vehicle owners or admins can delete vehicles' });
    }
    
    // Check if user owns this vehicle (unless admin)
    if (req.user.role !== 'Admin' && vehicle.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this vehicle' });
    }
    
    await Vehicle.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Vehicle removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addVehicle, getVehicles, updateVehicleStatus, getVehicleById, deleteVehicle };