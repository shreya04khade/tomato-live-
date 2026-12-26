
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
const authRoutes = require("./routes/authRoutes");
const { errorHandler } = require("./utils/errors");

app.use("/api/auth", authRoutes);
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/riders", require("./routes/riderRoutes"));
app.use((req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } });
});
app.use(errorHandler);
module.exports = app;
