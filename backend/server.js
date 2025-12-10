const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware - IMPORTANT: Add these BEFORE routes
app.use(cors());
app.use(express.json()); // This replaces body-parser
app.use(express.urlencoded({ extended: true }));

// Add request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  console.log('Body:', req.body);
  next();
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cityneeds';
// OR for MongoDB Atlas:
// const MONGODB_URI = 'mongodb+srv://username:password@cluster0.mongodb.net/cityneeds?retryWrites=true&w=majority';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully to cityneeds database'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.log('⚠️  Trying to connect without password for local development...');
    
    // Try local connection without auth for development
    mongoose.connect('mongodb://127.0.0.1:27017/cityneeds')
      .then(() => console.log('✅ Connected to local MongoDB'))
      .catch(localErr => console.error('❌ Local MongoDB Error:', localErr.message));
  });

// Registration Schema - SIMPLIFIED VERSION FIRST
const registrationSchema = new mongoose.Schema({
  registrationType: { type: String, required: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  city: { type: String, required: true },
  registrationDate: { type: Date, default: Date.now }
}, { collection: 'registrations' }); // Explicitly specify collection name

const Registration = mongoose.model('Registration', registrationSchema);

// Test route
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API is working!',
    timestamp: new Date()
  });
});

// Get stats
app.get('/api/registrations/stats', async (req, res) => {
  try {
    console.log('Fetching stats...');
    
    // For testing, return mock data first
    res.json({
      success: true,
      data: {
        stats: {
          ngos: 142,
          visitors: 8567,
          volunteers: 324
        },
        total: 9033
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Save Registration - SIMPLIFIED
app.post('/api/registrations', async (req, res) => {
  try {
    console.log('📥 Received POST request to /api/registrations');
    console.log('Request body:', req.body);
    
    // Validate required fields
    const requiredFields = ['registrationType', 'fullName', 'email', 'phone', 'city'];
    for (const field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({
          success: false,
          error: `Missing required field: ${field}`
        });
      }
    }
    
    // Simple validation for email format
    if (!/\S+@\S+\.\S+/.test(req.body.email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }
    
    // Create registration object
    const registrationData = {
      registrationType: req.body.registrationType,
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      city: req.body.city,
      registrationDate: new Date()
    };
    
    console.log('Saving to MongoDB:', registrationData);
    
    // Try to save to MongoDB
    const registration = new Registration(registrationData);
    const savedRegistration = await registration.save();
    
    console.log('✅ Saved to MongoDB with ID:', savedRegistration._id);
    
    res.status(201).json({
      success: true,
      data: {
        id: savedRegistration._id,
        message: 'Registration saved successfully!'
      }
    });
    
  } catch (error) {
    console.error('❌ Error saving registration:', error);
    
    // Handle duplicate email error
    if (error.code === 11000 || error.message.includes('duplicate')) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to save registration: ' + error.message
    });
  }
});

// Get all registrations
app.get('/api/registrations', async (req, res) => {
  try {
    const registrations = await Registration.find().sort({ registrationDate: -1 });
    
    res.json({
      success: true,
      data: registrations,
      count: registrations.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'API is running',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date()
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Test endpoint: http://localhost:${PORT}/api/test`);
  console.log(`📝 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📝 Registration POST: http://localhost:${PORT}/api/registrations`);
});