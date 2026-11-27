
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: [0, "Amount cannot be negative"],
    },

    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },

    year: {
      type: Number,
      required: true,
      min: 2020,
    },

    status: {
      type: String,
      enum: ["paid", "unpaid"],
      default: "unpaid",
    },

    paidAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// One payment record per user per month and year.
paymentSchema.index(
  { user: 1, month: 1, year: 1 },
  { unique: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
