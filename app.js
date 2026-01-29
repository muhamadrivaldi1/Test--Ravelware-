const express = require("express");
const cors = require("cors");
const app = express();

// Middleware
app.use(cors()); 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Energy Monitoring API",
    status: "running",
    version: "1.0.0",
    endpoints: {
      realtime: {
        method: "GET",
        path: "/api/realtime/:panel",
        description: "Get realtime data for specific panel",
        example: "/api/realtime/panel1"
      }
    }
  });
});

const energyRoutes = require("./routes/energyRoutes"); 
app.use("/api", energyRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
    path: req.path,
    message: "The endpoint you're looking for does not exist"
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.stack);
  res.status(500).json({
    error: "Internal Server Error",
    message: err.message
  });
});

module.exports = app;
