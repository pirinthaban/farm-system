const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductOrder'
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VehicleBooking'
  },
  amount: {
    type: Number,
    required: true
  },
  payment_method: {
    type: String,
    enum: ['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Net Banking'],
    required: true
  },
  payment_date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed'],
    default: 'Pending'
  },
  card_details: {
    card_holder: String,
    card_number: String, // Last 4 digits only
    expiry_date: String,
    card_type: {
      type: String,
      enum: ['Visa', 'MasterCard', 'American Express', 'RuPay']
    }
  },
  transaction_id: {
    type: String,
    unique: true
  }
}, {
  timestamps: true
});

// Ensure either order or booking is provided
paymentSchema.pre('save', function(next) {
  if (!this.order && !this.booking) {
    next(new Error('Payment must be associated with either an order or a booking'));
  }
  if (this.order && this.booking) {
    next(new Error('Payment cannot be associated with both order and booking'));
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);