const express = require('express');
const { getConversation, sendMessage, getUserConversations, deleteMessage } = require('../controllers/message');
const auth = require('../middleware/auth');

const router = express.Router();

// All message routes require authentication
router.use(auth);

router.get('/conversations', getUserConversations);
router.get('/:userId', getConversation);
router.post('/', sendMessage);
router.delete('/:messageId', deleteMessage);

module.exports = router;