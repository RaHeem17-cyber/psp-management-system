const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const Profile = require("./models/Profile");
const Address = require("./models/Address");
const Payment = require("./models/Payment");
const Message = require("./models/Message");

async function testModels() {
  const created = {
    users: [],
    profiles: [],
    addresses: [],
    payments: [],
    messages: [],
  };

  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB!");

    // Ensure indexes exist before inserting test records.
    await Promise.all([
      User.init(),
      Profile.init(),
      Address.init(),
      Payment.init(),
      Message.init(),
    ]);

    // Create a test client with a hashed password.
    const hashedPassword = await bcrypt.hash("TestPass123!", 10);

    const client = await User.create({
      name: "Test Client",
      email: `test.client.${Date.now()}@example.com`,
      password: hashedPassword,
      role: "client",
    });

    created.users.push(client._id);

    // Create a test admin to receive the message.
    const admin = await User.create({
      name: "Test Admin",
      email: `test.admin.${Date.now()}@example.com`,
      password: hashedPassword,
      role: "admin",
    });

    created.users.push(admin._id);

    // Create a profile linked to the client.
    const profile = await Profile.create({
      user: client._id,
      phone: "08000000000",
    });

    created.profiles.push(profile._id);

    // Create an address linked to the client.
    const address = await Address.create({
      user: client._id,
      street: "10 Test Street",
      city: "Ikeja",
      state: "Lagos",
      isPrimary: true,
    });

    created.addresses.push(address._id);

    // Create a mock monthly payment.
    const payment = await Payment.create({
      user: client._id,
      amount: 5000,
      month: 10,
      year: 2026,
      status: "unpaid",
    });

    created.payments.push(payment._id);

    // Create a message from the client to the admin.
    const message = await Message.create({
      sender: client._id,
      recipient: admin._id,
      subject: "Test message",
      body: "This is a database test.",
    });

    created.messages.push(message._id);

    // Retrieve saved data from MongoDB.
    const savedClient = await User.findById(client._id);
    const savedAddress = await Address.findOne({
      user: client._id,
    });
    const savedPayment = await Payment.findById(payment._id);
    const savedMessage = await Message.findById(message._id);

    if (!savedClient || !savedAddress || !savedPayment || !savedMessage) {
      throw new Error("One or more records could not be retrieved.");
    }

    console.log("User saved and retrieved:", savedClient.name);
    console.log("Address UUID:", savedAddress.uuid);
    console.log("Payment status:", savedPayment.status);
    console.log("Message subject:", savedMessage.subject);
    console.log("All five models passed the database test!");
  } catch (error) {
    console.error("Database test failed:", error.message);
    process.exitCode = 1;
  } finally {
    // Remove only records created by this test.
    try {
      await Message.deleteMany({
        _id: { $in: created.messages },
      });
      await Payment.deleteMany({
        _id: { $in: created.payments },
      });
      await Address.deleteMany({
        _id: { $in: created.addresses },
      });
      await Profile.deleteMany({
        _id: { $in: created.profiles },
      });
      await User.deleteMany({
        _id: { $in: created.users },
      });
    } catch (cleanupError) {
      console.error("Test cleanup failed:", cleanupError.message);
      process.exitCode = 1;
    }

    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
}

testModels();