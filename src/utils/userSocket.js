const User = require('../models/users');


const addUser = async (userId, socketId) => {
  const user = await User.findById(userId);
  if (user) {
    user.socketId = socketId;
    user.save();
  }
};

const removeUser = async (userId) => {
  const user = await User.findById(userId);
  if (user) {
    user.socketId = null;
    user.save();
  }
};

const getUser = async (userId) => {
    return await User.findById(userId);
}

module.exports = {
  addUser,
  removeUser,
  getUser
};

