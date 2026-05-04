/**
 * seed.js — Run once to populate MongoDB with your initial data
 * Usage: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Customer = require('./models/Customer');
const Sale = require('./models/Sale');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/inventory_db');
  console.log('✅ Connected to MongoDB');

  // --- Admin user ---
  const existing = await User.findOne({ username: 'sari' });
  if (!existing) {
    const admin = new User({
      fullName: 'Sari Admin',
      username: 'sari',
      email: 'sari@inventory.local',
      phone: '0900000000',
      password: 'ChangeMe123!',   // <-- CHANGE THIS after first login
      role: 'admin',
      status: 'Active',
    });
    await admin.save();
    console.log('✅ Admin user created  (username: sari, password: ChangeMe123!)');
  } else {
    console.log('ℹ️  Admin user already exists, skipping.');
  }

  // --- Sample products ---
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany([
      { productId: '10019', name: 'GODMIDDAG (18 Piece)', category: 'Dinnerware', price: 3900, stock: 15, restockLevel: 3, unit: 'KIT', location: 'Addis Abeba, Gerji - Main Showroom' },
      { productId: '10018', name: 'GLADELIG (18 Piece Dinner Wareset)', category: 'Dinnerware', price: 9800, stock: 70, restockLevel: 5, unit: 'KIT', location: 'Addis Abeba, Gerji - Main Showroom' },
    ]);
    console.log('✅ Sample products inserted');
  } else {
    console.log('ℹ️  Products already exist, skipping.');
  }

  console.log('\n🎉 Seed complete! You can now start the server.\n');
  await mongoose.disconnect();
}

seed().catch(err => { console.error('❌ Seed error:', err); process.exit(1); });
