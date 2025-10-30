const VehicleBooking = require('../models/VehicleBooking');
const Vehicle = require('../models/Vehicle');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private (All users)
const createBooking = async (req, res) => {
  try {
    const { vehicle, start_date, end_date, total_price } = req.body;

    // Check if user has a valid role
    if (!['Farmer', 'VehicleOwner', 'Buyer'].includes(req.user.role)) {
      return res.status(403).json({ message: 'You must be a Farmer, Vehicle Owner, or Buyer to book vehicles' });
    }

    // Check vehicle availability
    const vehicleDoc = await Vehicle.findById(vehicle);
    if (!vehicleDoc) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicleDoc.status !== 'Available') {
      return res.status(400).json({ message: 'Vehicle is not available' });
    }

    // Validate dates
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const currentDate = new Date();

    if (startDate < currentDate) {
      return res.status(400).json({ message: 'Cannot book for past dates' });
    }

    if (startDate >= endDate) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Check for overlapping bookings
    const existingBooking = await VehicleBooking.findOne({
      vehicle,
      status: { $in: ['Pending', 'Confirmed'] },
      $or: [
        { start_date: { $lte: end_date }, end_date: { $gte: start_date } },
        { start_date: { $gte: start_date, $lte: end_date } }
      ]
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'Vehicle is already booked for these dates' });
    }

    // Validate total price
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const expectedPrice = vehicleDoc.rent_price * days;
    if (total_price !== expectedPrice) {
      return res.status(400).json({ message: 'Invalid total price' });
    }

    const booking = await VehicleBooking.create({
      vehicle,
      user: req.user._id,
      start_date,
      end_date,
      total_price,
    });

    // Update vehicle status
    vehicleDoc.status = 'Booked';
    await vehicleDoc.save();

    // Populate the booking with vehicle and user details
    await booking.populate('vehicle');
    await booking.populate('user', 'name email phone');

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private
const getBookings = async (req, res) => {
  try {
    let bookings;
    if (req.user.role === 'Admin') {
      // Admin can see all bookings
      bookings = await VehicleBooking.find();
    } else if (req.user.role === 'VehicleOwner') {
      // Vehicle owners can see bookings for their vehicles
      const ownedVehicles = await Vehicle.find({ owner: req.user._id });
      const vehicleIds = ownedVehicles.map(v => v._id);
      bookings = await VehicleBooking.find({ vehicle: { $in: vehicleIds } });
    } else {
      // Other users can see their own bookings
      bookings = await VehicleBooking.find({ user: req.user._id });
    }

    // Populate the bookings with vehicle and user details
    await VehicleBooking.populate(bookings, [
      { 
        path: 'vehicle',
        populate: { path: 'owner', select: 'name email phone' }
      },
      { path: 'user', select: 'name email phone role' }
    ]);
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await VehicleBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Allow both the user who made the booking and the vehicle owner to update status
    const vehicle = await Vehicle.findById(booking.vehicle);
    const isVehicleOwner = vehicle.owner.toString() === req.user._id.toString();
    const isBookingUser = booking.user.toString() === req.user._id.toString();
    
    if (!isVehicleOwner && !isBookingUser && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    booking.status = status;
    const updatedBooking = await booking.save();

    // Update vehicle status if booking is completed or cancelled
    if (status === 'Completed' || status === 'Cancelled') {
      await Vehicle.findByIdAndUpdate(booking.vehicle, { status: 'Available' });
    }

    // Populate the booking details before sending response
    await updatedBooking.populate([
      { 
        path: 'vehicle',
        populate: { path: 'owner', select: 'name email phone' }
      },
      { path: 'user', select: 'name email phone role' }
    ]);

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const booking = await VehicleBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Allow both the user who made the booking and the vehicle owner to cancel
    const vehicle = await Vehicle.findById(booking.vehicle);
    const isVehicleOwner = vehicle.owner.toString() === req.user._id.toString();
    const isBookingUser = booking.user.toString() === req.user._id.toString();
    
    if (!isVehicleOwner && !isBookingUser && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    // Only allow cancellation of pending or confirmed bookings
    if (!['Pending', 'Confirmed'].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot cancel a booking that is ${booking.status.toLowerCase()}` });
    }

    booking.status = 'Cancelled';
    const updatedBooking = await booking.save();

    // Update vehicle status
    await Vehicle.findByIdAndUpdate(booking.vehicle, { status: 'Available' });

    // Populate the booking details before sending response
    await updatedBooking.populate([
      { 
        path: 'vehicle',
        populate: { path: 'owner', select: 'name email phone' }
      },
      { path: 'user', select: 'name email phone role' }
    ]);

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    const booking = await VehicleBooking.findById(req.params.id).populate([
      { 
        path: 'vehicle',
        populate: { path: 'owner', select: 'name email phone' }
      },
      { path: 'user', select: 'name email phone role' }
    ]);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check authorization
    const vehicle = await Vehicle.findById(booking.vehicle._id);
    const isVehicleOwner = vehicle.owner._id.toString() === req.user._id.toString();
    const isBookingUser = booking.user._id.toString() === req.user._id.toString();
    
    if (!isVehicleOwner && !isBookingUser && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }
    
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete booking
// @route   DELETE /api/bookings/:id
// @access  Private (Admin only)
const deleteBooking = async (req, res) => {
  try {
    const booking = await VehicleBooking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Only admins can delete bookings
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only admins can delete bookings' });
    }
    
    // Update vehicle status to available if booking was active
    if (['Pending', 'Confirmed'].includes(booking.status)) {
      await Vehicle.findByIdAndUpdate(booking.vehicle, { status: 'Available' });
    }
    
    await VehicleBooking.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Booking removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createBooking, getBookings, updateBookingStatus, cancelBooking, getBookingById, deleteBooking };