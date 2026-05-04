const mongoose = require('mongoose');

const SaleItemSchema = new mongoose.Schema({
  productId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: String,
  quantity:    Number,
  price:       Number,
}, { _id: false });

const SaleSchema = new mongoose.Schema({
  transactionId:  { type: String, required: true, unique: true },
  customerName:   { type: String, default: '' },
  customerId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
  items:          [SaleItemSchema],
  totalAmount:    { type: Number, required: true },
  paymentMethod:  { type: String, default: 'Cash' },
  paymentStatus:  { type: String, enum: ['Pending', 'Paid', 'Refunded'], default: 'Paid' },
  paymentProof:   { type: String, default: '' },
  type:           { type: String, enum: ['Single', 'Batch'], default: 'Single' },
  notes:          { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Sale', SaleSchema);
