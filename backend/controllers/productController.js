const Product = require('../models/Product');

// GET all products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error('❌ getProducts:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET single product
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Product not found' });
    res.status(500).json({ message: 'Server error' });
  }
};

// POST create product
const createProduct = async (req, res) => {
  try {
    const { productId, name, category, price, stock, restockLevel, unit, location, batchNumber, itemId, serialNumber, expiryDate, partNumber } = req.body;

    const product = new Product({
      productId,
      name,
      category,
      price:        parseFloat(price) || 0,
      stock:        parseInt(stock) || 0,
      restockLevel: parseInt(restockLevel) || 0,
      unit:         unit || 'KIT',
      location:     location || '',
      batchNumber:  batchNumber || '',
      itemId:       itemId || '',
      serialNumber: serialNumber || '',
      expiryDate:   expiryDate || null,
      partNumber:   partNumber || '',
      image:        req.file ? `/uploads/${req.file.filename}` : '',
    });

    const saved = await product.save();
    console.log('✅ Product created:', saved.name);
    res.status(201).json(saved);
  } catch (err) {
    console.error('❌ createProduct:', err);
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    if (err.code === 11000) return res.status(400).json({ message: 'Product ID already exists' });
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT update product
const updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.price !== undefined)        updates.price = parseFloat(updates.price);
    if (updates.stock !== undefined)        updates.stock = parseInt(updates.stock);
    if (updates.restockLevel !== undefined) updates.restockLevel = parseInt(updates.restockLevel);
    if (req.file)                           updates.image = `/uploads/${req.file.filename}`;

    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    console.log('✅ Product updated:', product.name);
    res.json(product);
  } catch (err) {
    console.error('❌ updateProduct:', err);
    if (err.name === 'CastError') return res.status(404).json({ message: 'Product not found' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    console.log('✅ Product deleted:', product.name);
    res.json({ message: 'Product deleted', product });
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Product not found' });
    res.status(500).json({ message: 'Server error' });
  }
};

// GET low stock
const getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({ $expr: { $lte: ['$stock', '$restockLevel'] } }).sort({ stock: 1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, getLowStockProducts };
