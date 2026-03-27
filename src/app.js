const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const userRoute = require('./routes/userRoutes');
const messageRoute = require('./routes/messageRoute');
const uploadRoute = require('./routes/uploadRoutes');
const socketHandler = require('./socket/socket');  // our live connection handler


const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increase limit for file uploads
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// routes
app.use('/api/users', userRoute);
app.use('/api/messages', messageRoute);
app.use('/api/upload', uploadRoute);

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: '*'
    }
})

// socket.io
socketHandler(io);


module.exports = { app, server, io };