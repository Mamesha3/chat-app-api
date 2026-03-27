const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Users = require('../models/users');

// Generate JWT Token
const generateSecretToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRE });
};

// Register user
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const userExists = await Users.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await Users.create({ username, email, password: hashedPassword });
    res.status(201).json({ _id: user._id, username: user.username, email: user.email });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await Users.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ message: 'Invalid credentials' });
    const Secrettoken = generateSecretToken(user._id)
    const Refreshtoken = generateRefreshToken(user._id)
    res.json({ _id: user._id, username: user.username, email: user.email, token: Secrettoken, refreshT: Refreshtoken });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all users (except current user)
exports.getUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    console.log('Fetching users for current user ID:', currentUserId);
    
    const allUsers = await Users.find({});
    console.log('Total users in DB:', allUsers.length);
    
    const users = await Users.find({ 
      _id: { $ne: currentUserId } 
    }).select('username email socketId');
    
    console.log('Users returned (excluding current):', users.length);
    console.log('User IDs returned:', users.map(u => ({ id: u._id, username: u.username })));
    
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Refresh token
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token required' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await Users.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const newSecretToken = generateSecretToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    res.json({
      token: newSecretToken,
      refreshT: newRefreshToken,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
};