
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

async function createAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error(
      "Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD before running this script."
    );
  }

  const name = ADMIN_NAME.trim();
  const email = ADMIN_EMAIL.trim().toLowerCase();

  if (name.length < 2 || name.length > 100) {
    throw new Error("Admin name must be between 2 and 100 characters.");
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254
  ) {
    throw new Error("Enter a valid admin email address.");
  }

  if (
    ADMIN_PASSWORD.length < 15 ||
    Buffer.byteLength(ADMIN_PASSWORD, "utf8") > 72
  ) {
    throw new Error(
      "Use an admin password of at least 15 characters and no more than 72 UTF-8 bytes."
    );
  }

  await mongoose.connect(process.env.MONGO_URI);

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error(
      "This email already exists. No account was changed. Use a new admin email or review the existing account manually."
    );
  }

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const admin = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "admin",
  });

  console.log("Admin account created successfully.");
  console.log("Admin ID:", admin._id.toString());
  console.log("Admin email:", admin.email);
  console.log("Role:", admin.role);
}

createAdmin()
  .catch((error) => {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
