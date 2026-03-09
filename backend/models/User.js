const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  resetCode: { type: String, default: null },
  twoFactorEnabled: { type: Boolean, default: false }, 
  twoFactorCode: { type: String, default: null },
  
  // 🚀 İŞTE CLOUD SYNC İÇİN GEREKEN YENİ PROFİL ALANLARI
  age: { type: String, default: '' },
  gender: { type: String, default: '' },
  bloodType: { type: String, default: '' },
  weight: { type: String, default: '' },
  height: { type: String, default: '' },

  // 🚀 BİZ EKLEDİK: TUR KONTROLÜ İÇİN TARİH ALANI
  lastTourDate: { type: Date, default: null }
});

module.exports = mongoose.model('User', UserSchema);