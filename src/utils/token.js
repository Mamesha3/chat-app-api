require('dotenv').config();
const jwt = require('jsonwebtoken');

// Generate token
const generateSecretToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET)
}

const generateRefreshToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: '7d',
    })
}

module.exports = { generateSecretToken, verifyToken, generateRefreshToken };