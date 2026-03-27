const express = require('express')
const { register, login, getUsers, refreshToken } = require('../controllers/auth')
const auth = require('../middleware/auth')

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/', auth, getUsers) // Protected route to get all users - changed from '/users' to '/'
router.post('/refresh-token', refreshToken) // Public route for token refresh

module.exports = router