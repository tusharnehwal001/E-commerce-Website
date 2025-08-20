const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['tops', 'outerwear', 'pants', 'shoes']
  },
  price: {
    type: Number,
    required: true
  },
  rating: {
    type: Number,
    default: 0
  },
  stock: {
    type: String,
    enum: ['in', 'low', 'out'],
    default: 'in'
  },
  description: {
    type: String,
    required: true
  },
  images: {
    type: [String],
    required: true
  },
  features: [String],
  sizes: [String],
  colors: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Product', ProductSchema);