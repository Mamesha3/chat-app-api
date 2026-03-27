const Messages = require('../models/messages');
const Users = require('../models/users');

// Send message
exports.sendMessage = async (req, res) => {
  try {
    const { receiver, message, file } = req.body;
    const sender = req.user.id; // Assuming you have auth middleware
    
    const messageData = {
      sender,
      receiver,
    };

    // Handle text message
    if (message) {
      messageData.message = message;
    } else {
      messageData.message = ''; // Empty string for file-only messages
    }

    // Handle file message (if file URL is provided directly)
    if (file) {
      messageData.file = file;
    }
    
    const newMessage = await Messages.create(messageData);
    
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get conversation between two users
exports.getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;
    
    const messages = await Messages.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId }
      ]
    }).sort({ createdAt: 1 });
    
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all user conversations
exports.getUserConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const conversations = await Messages.aggregate([
      {
        $match: {
          $or: [{ sender: userId }, { receiver: userId }]
        }
      },
      {
        $group: {
          _id: {
            $cond: {
              if: { $eq: ['$sender', userId] },
              then: '$receiver',
              else: '$sender'
            }
          },
          lastMessage: { $last: '$message' },
          lastMessageTime: { $last: '$createdAt' }
        }
      },
      { $sort: { lastMessageTime: -1 } }
    ]);
    
    // Get user details for each conversation
    const conversationsWithUsers = await Promise.all(
      conversations.map(async (conv) => {
        const user = await Users.findById(conv._id).select('username email');
        return {
          _id: conv._id,
          username: user.username,
          email: user.email,
          lastMessage: conv.lastMessage,
          lastMessageTime: conv.lastMessageTime
        };
      })
    );
    
    res.json(conversationsWithUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete message
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;
    
    const message = await Messages.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    if (message.sender !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await Messages.findByIdAndDelete(messageId);
    res.json({ message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};