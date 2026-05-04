const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ========== HELPERS ==========
const generateToken = (user) => jwt.sign(
  { id: user._id, username: user.username, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRE || '1h' }
);

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 60 * 60 * 1000,
  path: '/'
});

// ========== REGISTER ==========
router.post('/register', async (req, res) => {
  try {
    const { fullName, username, email, phone, password, companyName } = req.body;

    if (!fullName || !username || !email || !phone || !password)
      return res.status(400).json({ success: false, message: 'All required fields must be filled' });

    if (password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

    const duplicate = await User.findOne({ $or: [{ username }, { email }, { phone }] });
    if (duplicate) {
      const field = duplicate.username === username ? 'Username'
                  : duplicate.email === email ? 'Email' : 'Phone number';
      return res.status(400).json({ success: false, message: `${field} already in use` });
    }

    const newUser = new User({
      fullName, username, email, phone, password,
      companyName: companyName || '',
      role: 'staff',       // NEVER trust req.body.role
      status: 'Active',
    });

    await newUser.save();
    console.log('✅ User registered:', username);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please login.',
      user: { id: newUser._id, fullName: newUser.fullName, username: newUser.username, email: newUser.email, role: newUser.role }
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// ========== LOGIN ==========
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password)
      return res.status(400).json({ success: false, message: 'Username and password are required' });

    console.log('🔐 Login attempt:', username);

    let user;
    try {
      user = await User.findByCredentials(username, password);
    } catch (err) {
      return res.status(401).json({ success: false, message: err.message });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user);
    res.cookie('token', token, cookieOptions());

    console.log('✅ Login successful:', user.username);

    res.json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyName: user.companyName
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ========== LOGOUT ==========
router.post('/logout', (req, res) => {
  res.clearCookie('token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' });
  res.json({ success: true, message: 'Logged out successfully' });
});

// ========== VERIFY ==========
router.get('/verify', (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ valid: false, message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ valid: true, user: { id: decoded.id, username: decoded.username, role: decoded.role } });
  } catch {
    res.status(401).json({ valid: false, message: 'Invalid token' });
  }
});

// ========== GET CURRENT USER ==========
router.get('/me', async (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: { id: user._id, fullName: user.fullName, username: user.username, email: user.email, phone: user.phone, role: user.role, companyName: user.companyName } });
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
});

module.exports = router;
