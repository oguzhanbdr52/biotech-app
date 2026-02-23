const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  resetCode: { type: String, default: null },
  twoFactorEnabled: { type: Boolean, default: false }, 
  twoFactorCode: { type: String, default: null }       
});

module.exports = mongoose.model('User', UserSchema);