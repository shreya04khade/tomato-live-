
const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to Tomato Live Backend!",
        project: "Tomato Live"
    });
});

// Health API
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Tomato Live API is running"
    });
});

module.exports = app;
