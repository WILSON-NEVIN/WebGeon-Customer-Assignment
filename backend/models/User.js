const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mobile: { type: String }, // [cite: 18]
  role: { type: String, enum: ['admin', 'agent'], default: 'agent' },
});

module.exports = mongoose.model('User', UserSchema);