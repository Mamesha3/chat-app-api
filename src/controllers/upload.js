const { uploadFile } = require('../services/cloudinary');
const Messages = require('../models/messages');

// Upload file and send message
const uploadAndSendMessage = async (req, res) => {
  try {
    const { receiver, fileData, caption, originalName } = req.body;
    const sender = req.user.id;

    console.log('Upload request received:', {
      sender,
      receiver,
      hasFileData: !!fileData,
      fileDataLength: fileData?.length,
      caption: caption || 'none',
      originalName: originalName || 'none'
    });

    if (!fileData) {
      return res.status(400).json({ message: 'No file data provided' });
    }

    // Upload file to Cloudinary
    console.log('Starting Cloudinary upload...');
    const uploadResult = await uploadFile(fileData, 'chat_messages');
    console.log('Cloudinary upload result:', uploadResult);

    // Create message with file information
    const messageData = {
      sender,
      receiver,
      message: caption || '', // Optional caption
      file: {
        url: uploadResult.url,
        public_id: uploadResult.public_id,
        resource_type: uploadResult.resource_type,
        format: uploadResult.format,
        size: uploadResult.size,
        width: uploadResult.width,
        height: uploadResult.height,
        original_name: originalName || 'file'
      }
    };

    const newMessage = await Messages.create(messageData);
    console.log('Message created:', newMessage._id);

    res.status(201).json(newMessage);

  } catch (error) {
    console.error('Upload and send message error:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to upload file and send message' 
    });
  }
};

// Validate file before upload
const validateFile = (req, res, next) => {
  const { fileData } = req.body;

  if (!fileData) {
    return res.status(400).json({ message: 'No file data provided' });
  }

  // Extract MIME type from base64
  const matches = fileData.match(/^data:(.+?);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    return res.status(400).json({ message: 'Invalid file format' });
  }

  const mimeType = matches[1];
  const buffer = Buffer.from(matches[2], 'base64');
  const fileSizeInMB = buffer.length / (1024 * 1024);

  // Supported file types
  const supportedTypes = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
    'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'
  ];

  if (!supportedTypes.includes(mimeType)) {
    return res.status(400).json({ 
      message: 'Unsupported file type. Supported types: JPEG, PNG, GIF, WebP, MP4, WebM, OGG, QuickTime' 
    });
  }

  // File size limits (10MB for images, 50MB for videos)
  const maxSize = mimeType.startsWith('image/') ? 10 : 50;
  
  if (fileSizeInMB > maxSize) {
    return res.status(400).json({ 
      message: `File size too large. Maximum size: ${maxSize}MB` 
    });
  }

  next();
};

module.exports = {
  uploadAndSendMessage,
  validateFile
};
