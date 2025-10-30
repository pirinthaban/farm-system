const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vehicle_type: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  rent_price: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Available', 'Booked', 'Maintenance'],
    default: 'Available'
  },
  image: {
    type: String,  // Store base64 image string
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Vehicle', vehicleSchema);