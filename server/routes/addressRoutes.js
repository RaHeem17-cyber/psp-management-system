
const express = require("express");
const mongoose = require("mongoose");
const Address = require("../models/Address");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticateToken);

function validateAddress(body) {
  const { label, street, city, state } = body || {};

  const fields = { label, street, city, state };

  for (const [key, value] of Object.entries(fields)) {
    if (typeof value !== "string" || value.trim() === "") {
      return `${key} is required.`;
    }

    if (value.trim().length > 150) {
      return `${key} must be 150 characters or fewer.`;
    }
  }

  return null;
}

// READ: GET /api/addresses
router.get("/", async (req, res, next) => {
  try {
    const addresses = await Address.find({
      user: req.user._id,
    }).sort({ createdAt: 1 });

    res.json({ addresses });
  } catch (error) {
    next(error);
  }
});

// CREATE: POST /api/addresses
router.post("/", async (req, res, next) => {
  try {
    const validationError = validateAddress(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (
      req.body.isPrimary !== undefined &&
      typeof req.body.isPrimary !== "boolean"
    ) {
      return res.status(400).json({
        message: "isPrimary must be true or false.",
      });
    }

    const existingCount = await Address.countDocuments({
      user: req.user._id,
    });

    // The first address must be primary.
    const makePrimary =
      existingCount === 0 || req.body.isPrimary === true;

    if (makePrimary) {
      await Address.updateMany(
        { user: req.user._id, isPrimary: true },
        { $set: { isPrimary: false } }
      );
    }

    const address = await Address.create({
      user: req.user._id,
      label: req.body.label.trim(),
      street: req.body.street.trim(),
      city: req.body.city.trim(),
      state: req.body.state.trim(),
      isPrimary: makePrimary,
    });

    res.status(201).json({
      message: "Address created successfully.",
      address,
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE: PUT /api/addresses/:id
router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid address ID.",
      });
    }

    const validationError = validateAddress(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const address = await Address.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        message: "Address not found.",
      });
    }

    if (
      req.body.isPrimary !== undefined &&
      typeof req.body.isPrimary !== "boolean"
    ) {
      return res.status(400).json({
        message: "isPrimary must be true or false.",
      });
    }

    // A primary address cannot be unset while it is the only primary.
    if (address.isPrimary && req.body.isPrimary === false) {
      return res.status(400).json({
        message: "Choose another primary address first.",
      });
    }

    const makePrimary = req.body.isPrimary === true;

    if (makePrimary) {
      await Address.updateMany(
        { user: req.user._id, isPrimary: true },
        { $set: { isPrimary: false } }
      );
    }

    address.label = req.body.label.trim();
    address.street = req.body.street.trim();
    address.city = req.body.city.trim();
    address.state = req.body.state.trim();

    if (makePrimary) {
      address.isPrimary = true;
    }

    await address.save();

    res.json({
      message: "Address updated successfully.",
      address,
    });
  } catch (error) {
    next(error);
  }
});

// SET PRIMARY: PATCH /api/addresses/:id/primary
router.patch("/:id/primary", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid address ID.",
      });
    }

    const address = await Address.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        message: "Address not found.",
      });
    }

    if (!address.isPrimary) {
      await Address.updateMany(
        { user: req.user._id, isPrimary: true },
        { $set: { isPrimary: false } }
      );

      address.isPrimary = true;
      await address.save();
    }

    res.json({
      message: "Primary address updated successfully.",
      address,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE: DELETE /api/addresses/:id
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid address ID.",
      });
    }

    const address = await Address.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        message: "Address not found.",
      });
    }

    const wasPrimary = address.isPrimary;

    await address.deleteOne();

    // If the primary address was deleted, promote the oldest remaining one.
    if (wasPrimary) {
      const nextPrimary = await Address.findOne({
        user: req.user._id,
      }).sort({ createdAt: 1, _id: 1 });

      if (nextPrimary) {
        nextPrimary.isPrimary = true;
        await nextPrimary.save();
      }
    }

    res.json({
      message: "Address deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
