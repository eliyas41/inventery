const Sale = require('../models/Sale');

const getAllSales = async (req, res) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 });
    res.json(sales);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Sale not found' });
    res.status(500).json({ message: 'Server error' });
  }
};

const getSaleByTransactionId = async (req, res) => {
  try {
    const sale = await Sale.findOne({ transactionId: req.params.transactionId });
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const createSale = async (req, res) => {
  try {
    const transactionId = 'FS-' + Date.now();
    const sale = new Sale({ ...req.body, transactionId });
    const saved = await sale.save();
    console.log('✅ Sale created:', transactionId);
    res.status(201).json(saved);
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Server error' });
  }
};

const updateSale = async (req, res) => {
  try {
    const sale = await Sale.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const deleteSale = async (req, res) => {
  try {
    const sale = await Sale.findByIdAndDelete(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json({ message: 'Sale deleted', sale });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getTotalSales = async (req, res) => {
  try {
    const result = await Sale.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]);
    res.json({ total: result[0]?.total || 0 });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getSalesStats = async (req, res) => {
  try {
    const total = await Sale.countDocuments();
    const revenue = await Sale.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]);
    res.json({ totalSales: total, totalRevenue: revenue[0]?.total || 0 });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getRecentSales = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const sales = await Sale.find().sort({ createdAt: -1 }).limit(limit);
    res.json(sales);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getSalesByDateRange = async (req, res) => {
  try {
    const { start, end } = req.query;
    const query = {};
    if (start || end) {
      query.createdAt = {};
      if (start) query.createdAt.$gte = new Date(start);
      if (end)   query.createdAt.$lte = new Date(end);
    }
    const sales = await Sale.find(query).sort({ createdAt: -1 });
    res.json(sales);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const processPayment    = async (req, res) => res.json({ message: 'Payment processed (stub)' });
const getPaymentByTransactionId = async (req, res) => {
  try {
    const sale = await Sale.findOne({ transactionId: req.params.transactionId });
    if (!sale) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ transactionId: sale.transactionId, paymentMethod: sale.paymentMethod, paymentStatus: sale.paymentStatus, totalAmount: sale.totalAmount });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};
const updatePaymentStatus = async (req, res) => {
  try {
    const sale = await Sale.findOneAndUpdate({ transactionId: req.params.transactionId }, { paymentStatus: req.body.paymentStatus }, { new: true });
    if (!sale) return res.status(404).json({ message: 'Transaction not found' });
    res.json(sale);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};
const generateInvoice = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json({ invoice: sale });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

module.exports = { getAllSales, getSaleById, getSaleByTransactionId, createSale, updateSale, deleteSale, getTotalSales, getSalesStats, getRecentSales, getSalesByDateRange, processPayment, getPaymentByTransactionId, updatePaymentStatus, generateInvoice };
