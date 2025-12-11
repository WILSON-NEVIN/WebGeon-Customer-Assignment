require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected for Seeding'))
  .catch(err => console.log(err));

const seedAdmin = async () => {
  try {
    // 1. Delete any existing admin with this email to prevent duplicates
    await User.deleteOne({ email: 'admin@test.com' });

    // 2. Create the new Admin
    const newAdmin = new User({
      name: 'Admin User',
      email: 'admin@test.com',
      password: 'admin123', // Plain text to match your current server.js
      role: 'admin'
    });

    await newAdmin.save();
    console.log('🎉 Admin Created Successfully!');
    console.log('-----------------------------------');
    console.log('Login Email:    admin@test.com');
    console.log('Login Password: admin123');
    console.log('-----------------------------------');
    
    process.exit();
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();