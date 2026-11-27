
const express = require("express");
const Profile = require("../models/Profile");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

// All profile endpoints require authentication.
router.use(authenticateToken);

// GET /api/profile
router.get("/", async (req, res, next) => {
  try {
    const profile = await Profile.findOne({
      user: req.user._id,
    });

    return res.json({ profile });
  } catch (error) {
    next(error);
  }
});

// PUT /api/profile
router.put("/", async (req, res, next) => {
  try {
    const { phone, dateOfBirth } = req.body || {};

    if (
      phone !== undefined &&
      (typeof phone !== "string" || phone.trim().length > 30)
    ) {
      return res.status(400).json({
        message: "Phone must be a string of 30 characters or fewer.",
      });
    }

    if (dateOfBirth !== undefined && dateOfBirth !== "") {
      if (
        typeof dateOfBirth !== "string" ||
        Number.isNaN(Date.parse(dateOfBirth))
      ) {
        return res.status(400).json({
          message: "Please provide a valid date of birth.",
        });
      }

      const birthDate = new Date(dateOfBirth);

      if (birthDate > new Date()) {
        return res.status(400).json({
          message: "Date of birth cannot be in the future.",
        });
      }
    }

    const updates = {};

    if (phone !== undefined) {
      updates.phone = phone.trim();
    }

    if (dateOfBirth !== undefined) {
      updates.dateOfBirth = dateOfBirth
        ? new Date(dateOfBirth)
        : null;
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: updates,
        $setOnInsert: { user: req.user._id },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.json({
      message: "Profile saved successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
