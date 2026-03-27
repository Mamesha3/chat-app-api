const mongoose = require('mongoose');

// Message Schema
const messageSchema = new mongoose.Schema({
  sender: {
    type: String,
    required: true
  },
  receiver: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: false // Made optional since file-only messages might not have text
  },
  file: {
    url: String,
    public_id: String,
    resource_type: String,
    format: String,
    size: Number,
    width: Number,
    height: Number,
    original_name: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Message', messageSchema);