const express = require("express");
const mongoose = require("mongoose");
const Payment = require("../models/Payment");
const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// All payment routes require authentication
router.use(authenticateToken);

// GET /api/payments
// Clients can view only their own payment history
router.get("/", async (req, res, next) => {
  try {
    const payments = await Payment.find({
      user: req.user._id,
    }).sort({ year: -1, month: -1 });

    res.json({ payments });
  } catch (error) {
    next(error);
  }
});

// POST /api/payments
// Create an unpaid monthly payment record
router.post("/", async (req, res, next) => {
  try {
    const { month, year, amount } = req.body;

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year) ||
      year < 2020 ||
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        message: "Provide a valid month, year, and positive amount.",
      });
    }

    const payment = await Payment.create({
      user: req.user._id,
      month,
      year,
      amount,
      status: "unpaid",
    });

    res.status(201).json({
      message: "Monthly payment record created.",
      payment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A payment record already exists for this month.",
      });
    }

    next(error);
  }
});

// PATCH /api/payments/:id/mock-pay
// Mark the client's own mock payment as paid
router.patch("/:id/mock-pay", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid payment ID." });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found." });
    }

    if (payment.status === "paid") {
      return res.status(400).json({
        message: "Payment is already paid.",
      });
    }

    payment.status = "paid";
    payment.paidAt = new Date();

    await payment.save();

    res.json({
      message: "Mock payment marked as paid.",
      payment,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/payments/admin/all
// Admins can view all payments
router.get(
  "/admin/all",
  authorizeRoles("admin"),
  async (req, res, next) => {
    try {
      const payments = await Payment.find()
        .populate("user", "name email")
        .sort({ year: -1, month: -1 });

      res.json({ payments });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;