const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  productId: { type: String, required: true, unique: true, trim: true },
  name:       { type: String, required: true, trim: true },
  category:   { type: String, required: true, trim: true },
  price:      { type: Number, required: true, min: 0 },
  stock:      { type: Number, required: true, default: 0, min: 0 },
  restockLevel:{ type: Number, required: true, default: 0, min: 0 },
  unit:       { type: String, enum: ['KIT', 'PCS', 'SET'], default: 'KIT' },
  location:   { type: String, default: '', trim: true },
  image:      { type: String, default: '' },
  batchNumber:{ type: String, default: '' },
  itemId:     { type: String, default: '' },
  serialNumber:{ type: String, default: '' },
  expiryDate: { type: Date, default: null },
  partNumber: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
