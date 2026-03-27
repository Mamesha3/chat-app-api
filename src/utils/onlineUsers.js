// In-memory store for online users
const onlineUsers = new Map();

const addUser = (userId, socketId) => {
  onlineUsers.set(userId, socketId);
  console.log(`User ${userId} is now online with socket ${socketId}`);
};

const removeUser = (userId) => {
  onlineUsers.delete(userId);
  console.log(`User ${userId} is now offline`);
};

const getUser = (userId) => {
  return onlineUsers.get(userId);
};

const getAllOnlineUsers = () => {
  return Array.from(onlineUsers.keys());
};

const isUserOnline = (userId) => {
  return onlineUsers.has(userId);
};

module.exports = {
  addUser,
  removeUser,
  getUser,
  getAllOnlineUsers,
  isUserOnline,
};
