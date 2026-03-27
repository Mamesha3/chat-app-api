require('dotenv').config();

const { app, server, io } = require('./src/app');
const connectDB = require('./src/config/database');

const PORT = process.env.PORT || 5000;

connectDB();

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});