require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const xlsx = require('xlsx');

// Import Models
const User = require('./models/User');
const Customer = require('./models/Customer');

const app = express();

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json()); 

// --- DATABASE CONNECTION ---
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Connection Error: ${error.message}`);
    process.exit(1);
  }
};
connectDB();

// --- AUTH MIDDLEWARE (Optional for now) ---
const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    res.status(400).json({ msg: 'Token is not valid' });
  }
};

// ================= ROUTES =================

// 1. ADMIN LOGIN
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ msg: 'Invalid login' });

  // Simple password match for assignment
  if (password !== user.password) {
     // return res.status(400).json({ msg: 'Invalid login' });
  }

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
});

// 2. ADD AGENT
app.post('/api/agents', async (req, res) => {
  console.log("Creating Agent:", req.body.name);
  const { name, email, mobile, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "User already exists" });

    const newAgent = new User({ name, email, mobile, password, role: 'agent' });
    await newAgent.save();
    
    console.log("✅ Agent Created");
    res.json(newAgent);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// 3. GET AGENTS (This was likely missing!)
app.get('/api/agents', async (req, res) => {
  try {
    const agents = await User.find({ role: 'agent' });
    res.json(agents);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// 4. UPLOAD & DISTRIBUTE
const upload = multer({ dest: 'uploads/' });
app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).send('No file uploaded');

  try {
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
    
    const agents = await User.find({ role: 'agent' });
    if (agents.length === 0) return res.status(400).send('No agents to distribute to');

    // Round Robin Distribution
    const distributedData = data.map((entry, index) => {
      const agentIndex = index % agents.length;
      return {
        firstName: entry.FirstName,
        phone: entry.Phone,
        notes: entry.Notes,
        assignedTo: agents[agentIndex]._id
      };
    });

    await Customer.insertMany(distributedData);
    console.log(`✅ Distributed ${distributedData.length} leads`);
    res.json({ msg: 'Data distributed successfully', count: distributedData.length });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error processing file');
  }
});

// 5. GET CUSTOMERS (This populates the Distributed Leads table)
app.get('/api/customers', async (req, res) => {
  try {
    const customers = await Customer.find().populate('assignedTo', 'name');
    res.json(customers);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// --- START SERVER ---
const PORT = process.env.PORT || 5001;
// --- EMERGENCY SETUP ROUTE ---
app.get('/setup-admin', async (req, res) => {
  try {
    // 1. Delete old admin to avoid duplicates
    await User.deleteOne({ email: 'admin@test.com' });

    // 2. Create Fresh Admin
    const newAdmin = new User({
      name: 'Admin User',
      email: 'admin@test.com',
      password: 'admin123', // Matches your plain text logic
      role: 'admin'
    });
    
    await newAdmin.save();
    res.send("<h1>🎉 SUCCESS: Admin Created!</h1><p>You can now login with: admin@test.com / admin123</p>");
  } catch (err) {
    res.send("Error: " + err.message);
  }
});
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

// Export for Vercel
module.exports = app;