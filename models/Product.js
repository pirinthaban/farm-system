const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product_name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  price_per_unit: {
    type: Number,
    required: true
  },
  quantity_available: {
    type: Number,
    required: true
  },
  image: {
    type: String,  // Store base64 image string
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);