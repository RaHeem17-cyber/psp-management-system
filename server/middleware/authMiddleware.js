
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authorizeRoles = require("./roleMiddleware");

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    // Load the current user and role from the database.
    const user = await User.findById(decoded.userId)
      .select("name email role");

    if (!user) {
      return res.status(401).json({
        message: "Invalid or expired session.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError" ||
        error.name === "NotBeforeError") {
      return res.status(401).json({
        message: "Invalid or expired session.",
      });
    }

    return next(error);
  }
}

module.exports = {
  authenticateToken,
  authorizeRoles
};
