require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

console.log("--- STARTING DIAGNOSIS ---");

// Force a 5-second timeout so it doesn't hang forever
const options = {
  serverSelectionTimeoutMS: 5000, 
  socketTimeoutMS: 45000,
};

mongoose.connect(process.env.MONGO_URI, options)
  .then(() => {
    console.log("✅ 1. MongoDB Connected Successfully");
    testInsert();
  })
  .catch(err => {
    console.error("❌ CRITICAL CONNECTION ERROR:");
    console.error(err);
    process.exit(1);
  });

async function testInsert() {
  try {
    console.log("⏳ 2. Attempting to save a dummy user...");
    
    // Create a random email so we don't get "Duplicate Error"
    const randomEmail = `test_agent_${Math.floor(Math.random() * 9999)}@test.com`;
    
    const newUser = new User({
      name: "Test Agent",
      email: randomEmail,
      mobile: "1234567890",
      password: "password123", // Manually hashed for test
      role: "agent"
    });

    await newUser.save();
    console.log("✅ 3. SUCCESS! User saved to database.");
    console.log("--- SYSTEM IS WORKING. DELETE THIS FILE. ---");
    process.exit(0);
  } catch (error) {
    console.error("❌ 4. ERROR DURING SAVE:");
    console.error(error);
    process.exit(1);
  }
}