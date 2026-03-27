const express = require('express');
const { uploadAndSendMessage, validateFile } = require('../controllers/upload');
const auth = require('../middleware/auth');

const router = express.Router();

// All upload routes require authentication
router.use(auth);

// Upload file and send message
router.post('/message', validateFile, uploadAndSendMessage);

module.exports = router;
