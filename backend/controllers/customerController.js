const Customer = require('../models/Customer');

const getAllCustomers = async (req, res) => {
  try {
    const { search, type, status } = req.query;
    const query = {};
    if (type)   query.customerType = type;
    if (status) query.status = status;
    if (search) query.$or = [
      { fullName:     { $regex: search, $options: 'i' } },
      { phoneNumber:  { $regex: search, $options: 'i' } },
      { organization: { $regex: search, $options: 'i' } },
      { email:        { $regex: search, $options: 'i' } },
    ];
    const customers = await Customer.find(query).sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Customer not found' });
    res.status(500).json({ message: 'Server error' });
  }
};

const getCustomerByPhone = async (req, res) => {
  try {
    const customer = await Customer.findOne({ phoneNumber: req.params.phone });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const createCustomer = async (req, res) => {
  try {
    const { fullName, phoneNumber, organization, email, address, customerType, notes } = req.body;
    if (!fullName)     return res.status(400).json({ message: 'Customer name is required' });
    if (!phoneNumber)  return res.status(400).json({ message: 'Phone number is required' });

    const customer = new Customer({ fullName, phoneNumber, organization, email, address, customerType, notes });
    await customer.save();
    console.log('✅ Customer created:', fullName);
    res.status(201).json({ message: 'Customer created successfully', customer });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Phone number already in use' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Server error' });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json({ message: 'Customer updated successfully', customer });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Phone number already in use' });
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json({ message: 'Customer deleted successfully', customer });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getCustomerPurchases = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json({ customerId: customer._id, customerName: customer.fullName, purchases: customer.purchaseHistory });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const addCustomerPurchase = async (req, res) => {
  try {
    const { transactionId, type, quantity, amount, items, date } = req.body;
    if (!transactionId || !amount) return res.status(400).json({ message: 'Transaction ID and amount are required' });

    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    customer.purchaseHistory.push({ transactionId, type, quantity, amount, items, date: date || new Date() });
    await customer.save();
    res.status(201).json({ message: 'Purchase added', customer });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getCustomerStats = async (req, res) => {
  try {
    const [total, active, returned, inactive] = await Promise.all([
      Customer.countDocuments(),
      Customer.countDocuments({ status: 'Active' }),
      Customer.countDocuments({ status: 'Returned' }),
      Customer.countDocuments({ status: 'Inactive' }),
    ]);
    const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentCustomers = await Customer.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
    const revenueAgg = await Customer.aggregate([
      { $project: { totalSpent: { $sum: '$purchaseHistory.amount' } } },
      { $group: { _id: null, total: { $sum: '$totalSpent' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;
    res.json({ totalCustomers: total, activeCustomers: active, returnedCustomers: returned, inactiveCustomers: inactive, recentCustomers, totalRevenue, averageSpentPerCustomer: total > 0 ? totalRevenue / total : 0 });
  } catch (err) {
    res.status(500).json({ message: 'Error calculating stats' });
  }
};

const getRecentCustomers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const customers = await Customer.find().sort({ createdAt: -1 }).limit(limit);
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const searchCustomers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: 'Search query required' });
    const customers = await Customer.find({ $or: [
      { fullName:     { $regex: q, $options: 'i' } },
      { phoneNumber:  { $regex: q, $options: 'i' } },
      { organization: { $regex: q, $options: 'i' } },
      { email:        { $regex: q, $options: 'i' } },
    ]}).limit(20);
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getCustomerTypes    = (req, res) => res.json(['Regular', 'VIP', 'New', 'Wholesale', 'Corporate']);
const getCustomerStatuses = (req, res) => res.json(['Active', 'Inactive', 'Returned']);

module.exports = { getAllCustomers, getCustomerById, getCustomerByPhone, createCustomer, updateCustomer, deleteCustomer, getCustomerPurchases, addCustomerPurchase, getCustomerStats, getRecentCustomers, searchCustomers, getCustomerTypes, getCustomerStatuses };
