const cloudinary = require('cloudinary').v2;

// Configure Cloudinary with environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Log configuration on load (for debugging)
console.log('Cloudinary config loaded:', {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'NOT SET',
  api_key: process.env.CLOUDINARY_API_KEY ? 'SET' : 'NOT SET',
  api_secret: process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET'
});

// Upload file to Cloudinary
const uploadFile = async (base64Data, folder = 'chat_files') => {
  try {
    console.log('Uploading to Cloudinary, base64 length:', base64Data ? base64Data.length : 0);
    console.log('Base64 starts with:', base64Data ? base64Data.substring(0, 50) : 'undefined');
    
    // Extract the file type from base64 string
    const matches = base64Data.match(/^data:(.+?);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      console.error('Invalid base64 format, matches:', matches);
      throw new Error('Invalid base64 data format');
    }

    const mimeType = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');

    // Determine resource type based on MIME type
    let resourceType = 'auto';
    if (mimeType.startsWith('image/')) {
      resourceType = 'image';
    } else if (mimeType.startsWith('video/')) {
      resourceType = 'video';
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: resourceType,
          folder: folder,
          format: 'auto', // Let Cloudinary determine the format
          quality: 'auto', // Auto-optimize quality
          fetch_format: 'auto', // Auto-convert to best format
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      ).end(buffer);
    });

    return {
      url: result.secure_url,
      public_id: result.public_id,
      resource_type: result.resource_type,
      format: result.format,
      size: result.bytes,
      width: result.width,
      height: result.height
    };

  } catch (error) {
    console.error('Cloudinary upload error details:', error);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Cloudinary config:', {
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY ? '***' : 'undefined',
      api_secret: process.env.CLOUDINARY_API_SECRET ? '***' : 'undefined'
    });
    throw new Error('Failed to upload file to Cloudinary: ' + error.message);
  }
};

// Delete file from Cloudinary
const deleteFile = async (publicId, resourceType = 'auto') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType
    });
    
    return result;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error('Failed to delete file from Cloudinary');
  }
};

// Get file info from Cloudinary
const getFileInfo = async (publicId, resourceType = 'auto') => {
  try {
    const result = await cloudinary.api.resource(publicId, {
      resource_type: resourceType
    });
    
    return result;
  } catch (error) {
    console.error('Cloudinary get info error:', error);
    throw new Error('Failed to get file info from Cloudinary');
  }
};

module.exports = {
  uploadFile,
  deleteFile,
  getFileInfo,
  cloudinary
};
