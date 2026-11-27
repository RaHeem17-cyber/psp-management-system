
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    uuid: {
      type: String,
      unique: true,
      default: () => randomUUID(),
    },

    label: {
      type: String,
      trim: true,
      default: "Home",
    },

    street: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Allow only one primary address per user.
addressSchema.index(
  { user: 1 },
  {
    unique: true,
    partialFilterExpression: { isPrimary: true },
  }
);

module.exports = mongoose.model("Address", addressSchema);
