const Message = require('../models/messages');
const { addUser, removeUser, getUser, getAllOnlineUsers } = require('../utils/onlineUsers');

const socketHandler = (io) => {
    io.on('connection', (socket) => {
        console.log('user connected: ', socket.id);

        // Register user
        socket.on('register', (userId) => {
            addUser(userId, socket.id);
            socket.userId = userId; // Store userId in socket
            
            // Broadcast updated online users list
            io.emit('online_users', getAllOnlineUsers());
            console.log('user registered: ', userId);
            console.log('Online users:', getAllOnlineUsers());
        });

        // Send message
        socket.on('send_message', async (data) => {
            const { senderId, receiverId, text, file } = data;
            
            try {
                const messageData = {
                    sender: senderId,
                    receiver: receiverId,
                };

                // Handle text message
                if (text) {
                    messageData.message = text;
                } else {
                    messageData.message = ''; // Empty string for file-only messages
                }

                // Handle file message
                if (file) {
                    messageData.file = file;
                }

                const message = await Message.create(messageData);
                
                console.log('message sent: ', message);

                // Emit message to receiver if online
                const receiverSocketId = getUser(receiverId);
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit('receive_message', {
                        _id: message._id,
                        sender: message.sender,
                        receiver: message.receiver,
                        message: message.message,
                        file: message.file,
                        createdAt: message.createdAt
                    });
                    console.log(`Message sent to user ${receiverId} at socket ${receiverSocketId}`);
                } else {
                    console.log(`User ${receiverId} is offline, message saved`);
                }

                // Also emit back to sender for real-time update
                socket.emit('message_sent', {
                    _id: message._id,
                    sender: message.sender,
                    receiver: message.receiver,
                    message: message.message,
                    file: message.file,
                    createdAt: message.createdAt
                });

            } catch (error) {
                console.error('Error sending message:', error);
                socket.emit('message_error', { message: 'Failed to send message' });
            }
        });

        // Typing indicators
        socket.on('typing', (data) => {
            const { receiverId } = data;
            const receiverSocketId = getUser(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('user_typing', socket.userId);
            }
        });

        socket.on('stop_typing', (data) => {
            const { receiverId } = data;
            const receiverSocketId = getUser(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('user_stop_typing', socket.userId);
            }
        });

        // Handle disconnect
        socket.on('disconnect', () => {
            if (socket.userId) {
                removeUser(socket.userId);
                // Broadcast updated online users list
                io.emit('online_users', getAllOnlineUsers());
                console.log('user disconnected: ', socket.userId);
                console.log('Online users:', getAllOnlineUsers());
            }
        });
        
    })
}

module.exports = socketHandler;