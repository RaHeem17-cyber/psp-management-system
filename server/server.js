const addressRoutes = require("./routes/addressRoutes");
const profileRoutes = require("./routes/profileRoutes");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const paymentRoutes = require("./routes/paymentRoutes");
const authRoutes = require("./routes/authRoutes");
const { authenticateToken } = require("./middleware/authMiddleware");
const authorizeRoles = require("./middleware/roleMiddleware");
const messageRoutes = require("./routes/messageRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure the JWT secret is configured.
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from the server .env file.");
}

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);
app.use(express.json({ limit: "10kb" }));


app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes); 
app.use("/api/addresses", addressRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/messages", messageRoutes);
// Public test route
app.get("/", (req, res) => {
  res.json({
    message: "PSP Management System API is running!",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Temporary protected admin test route
app.get(
  "/api/admin/test",
  authenticateToken,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({
      message: "Admin access granted!",
    });
  }
);

// Central error handler
app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    message: "An unexpected server error occurred.",
  });
});

// Connect database before accepting requests
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
