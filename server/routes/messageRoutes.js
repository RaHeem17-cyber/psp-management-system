
const express = require("express");
const mongoose = require("mongoose");
const Message = require("../models/Message");

const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const User = require("../models/User");

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// 1. CLIENT: Send a message to admin
router.post("/", authorizeRoles("client"), async (req, res, next) => {
  try {
    const { subject, body } = req.body;

    if (!subject || !body) {
      return res.status(400).json({
        message: "Subject and message body are required.",
      });
    }

    const admin = await User.findOne({ role: "admin" });

    if (!admin) {
      return res.status(404).json({
        message: "Admin account not found.",
      });
    }

    const message = await Message.create({
      sender: req.user._id,
      recipient: admin._id,
      subject,
      body,
    });

    res.status(201).json({
      message: "Message sent successfully.",
      data: message,
    });
  } catch (error) {
    next(error);
  }
});

// 2. CLIENT: View own messages
router.get("/my-messages", async (req, res, next) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id },
        { recipient: req.user._id },
      ],
    })
      .populate("sender", "name email")
      .populate("recipient", "name email")
      .sort({ createdAt: -1 });

    res.json({ messages });
  } catch (error) {
    next(error);
  }
});

// 3. ADMIN: View all messages
router.get(
  "/admin/all",
  authorizeRoles("admin"),
  async (req, res, next) => {
    try {
      const messages = await Message.find()
        .populate("sender", "name email")
        .populate("recipient", "name email")
        .sort({ createdAt: -1 });

      res.json({ messages });
    } catch (error) {
      next(error);
    }
  }
);

// 4. Mark a received message as read
router.patch("/:id/read", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid message ID.",
      });
    }

    const message = await Message.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user._id,
      },
      { isRead: true },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        message: "Message not found.",
      });
    }

    res.json({
      message: "Message marked as read.",
      data: message,
    });
  } catch (error) {
    next(error);
  }
});


// 5. ADMIN: Reply to a client
router.post(
  "/admin/reply/:id",
  authorizeRoles("admin"),
  async (req, res, next) => {
    try {
      const { body } = req.body;

      if (!body || !body.trim()) {
        return res.status(400).json({
          message: "Message body is required.",
        });
      }

      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          message: "Invalid message ID.",
        });
      }

      const originalMessage = await Message.findById(
        req.params.id
      );

      if (!originalMessage) {
        return res.status(404).json({
          message: "Original message not found.",
        });
      }

      // Ensure the original message is a customer enquiry
      if (
        originalMessage.recipient.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can only reply to messages addressed to you.",
        });
      }

      // Automatically generate the reply subject
      const subject = originalMessage.subject.startsWith("Re:")
        ? originalMessage.subject
        : `Re: ${originalMessage.subject}`;

      const reply = await Message.create({
        sender: req.user._id,
        recipient: originalMessage.sender,
        subject,
        body: body.trim(),
      });

      res.status(201).json({
        message: "Reply sent successfully.",
        data: reply,
      });
    } catch (error) {
      next(error);
    }
  }
);


module.exports = router;
