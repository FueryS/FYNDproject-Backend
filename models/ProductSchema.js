// ./gymbackend/models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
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

module.exports = mongoose.model("Products", productSchema);
