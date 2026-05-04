const mongoose = require('mongoose');

const PurchaseItemSchema = new mongoose.Schema({
  productId:   String,
  productName: String,
  quantity:    Number,
  price:       Number,
}, { _id: false });

const PurchaseSchema = new mongoose.Schema({
  transactionId: { type: String, required: true },
  type:          { type: String, default: 'Single' },
  quantity:      { type: Number, default: 0 },
  amount:        { type: Number, required: true },
  date:          { type: Date, default: Date.now },
  items:         [PurchaseItemSchema],
});

const CustomerSchema = new mongoose.Schema({
  fullName:      { type: String, required: true, trim: true },
  phoneNumber:   { type: String, required: true, unique: true, trim: true },
  organization:  { type: String, default: 'Individual', trim: true },
  email:         { type: String, default: '', trim: true, lowercase: true },
  address:       { type: String, default: '' },
  customerType:  { type: String, enum: ['Regular', 'VIP', 'New', 'Wholesale', 'Corporate'], default: 'Regular' },
  status:        { type: String, enum: ['Active', 'Inactive', 'Returned'], default: 'Active' },
  notes:         { type: String, default: '' },
  purchaseHistory: [PurchaseSchema],
}, { timestamps: true });

// Virtual computed fields
CustomerSchema.virtual('totalPurchases').get(function () { return this.purchaseHistory.length; });
CustomerSchema.virtual('totalSpent').get(function () { return this.purchaseHistory.reduce((s, p) => s + p.amount, 0); });
CustomerSchema.virtual('lastPurchaseDate').get(function () {
  if (!this.purchaseHistory.length) return null;
  return this.purchaseHistory.slice().sort((a, b) => b.date - a.date)[0].date;
});

CustomerSchema.set('toJSON', { virtuals: true });
CustomerSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Customer', CustomerSchema);
