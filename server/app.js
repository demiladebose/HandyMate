const express = require("express");

const app = express();
const cors = require("cors");
app.use(cors());

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const authRoutes = require("./routes/authRoutes");

// API Routes
app.use("/api/auth", authRoutes);

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to HandyMate API",
    status: "Server is running",
  });
});

module.exports = app;
