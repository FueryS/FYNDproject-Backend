const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema({
  name: String,
  image: String,
  description: {
    hero: String,
    pitch: String,
    about: String,
  },
  originalPrice: Number,
  price: Number,
});

// Explicitly tell Mongoose to use the "offers" collection
module.exports = mongoose.model("Offer", offerSchema, "offers");
