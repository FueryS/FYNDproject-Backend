const mongoose = require("mongoose");

const hiredSchema = new mongoose.Schema({
  trainerEmail: {
    type: String,
    required: true,
    lowercase: true,
  },
  trainerName: {
    type: String,
    required: true,
  },
  userEmail: {
    type: String,
    required: true,
    lowercase: true,
  },
  userName: {
    type: String,
    required: true,
  },
  hiredAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Hired", hiredSchema);
