const express = require('express');
const app = express();
require('dotenv').config();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// Logging Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Test route
app.get('/', (req, res) => {
    res.json({ 
        message: 'Energy Monitoring API is running!',
        endpoints: {
            realtime: '/api/realtime/:panel'
        }
    });
});

// Routes
const energyRoutes = require('./routes/energyRoutes'); 
app.use('/api', energyRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ 
    error: "Route not found",
    path: req.path
  });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('=================================');
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('=================================');
    console.log(`InfluxDB URL: ${process.env.INFLUXDB_URL}`);
    console.log(`Organization: ${process.env.INFLUXDB_ORG}`);
    console.log(`Bucket: ${process.env.INFLUXDB_BUCKET}`);
    console.log('=================================');
    console.log('   Available endpoints:');
    console.log('   GET  /');
    console.log('   GET  /api/realtime/:panel');
    console.log('=================================');
});