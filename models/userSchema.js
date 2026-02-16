// models/userSchema.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
    trim: true,
  },
  role: {
    type: String,
    enum: ["user", "admin", "trainer"],
    default: "user",
  },
  trainer: {
    type: String,
    default: "",
  },
  order: {
    cart: {
      type: String,
      default: "",
    },
    confirmed: {
      type: String,
      default: "",
    },
  },
  ispremium: {
    type: Boolean,
    default: false,
  },
});

const User = mongoose.model("User", userSchema);

module.exports = User;
