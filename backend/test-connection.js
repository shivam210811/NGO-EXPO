// test-api.js
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API is working!',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/registrations/stats', (req, res) => {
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
});

app.listen(5001, () => {
  console.log('Test API running on http://localhost:5001');
  console.log('Test endpoint: http://localhost:5001/api/test');
  console.log('Stats endpoint: http://localhost:5001/api/registrations/stats');
});