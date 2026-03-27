require('dotenv').config()
const { verifyToken } = require('../utils/token')

const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')
    if(!token) {
        return res.status(401).json({ message: 'No token, authorization denied' })
    }
    
    try {
        const decoded = verifyToken(token)
        req.user = decoded
        next()
    } catch (error) {
        res.status(401).json({ message: 'Token is not valid' })
    }
}

module.exports = authMiddleware