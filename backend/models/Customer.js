const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({
  firstName: String, // [cite: 22]
  phone: String,
  notes: String,
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Links to Agent
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Customer', CustomerSchema);