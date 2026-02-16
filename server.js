// ./gymbackend/server.js
const express = require("express");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcrypt");
const connectDB = require("./db");

const Offer = require("./models/OffersSchema");
const Product = require("./models/ProductSchema");
const User = require("./models/userSchema");
const Trainer = require("./models/TrainerSchema");
const Admin = require("./models/AdminSchema");
const Order = require("./models/OrderSchema");
const Hired = require("./models/HiredSchema");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Serve static files (images)
app.use("/product", express.static(path.join(__dirname, "public/product")));
app.use("/products", express.static(path.join(__dirname, "public/products")));

// ---------------- USER SECTION ----------------

// User Signup
app.post("/api/signup", async (req, res) => {
  try {
    const { username, email, password, address } = req.body;
    if (!username || !email || !password || !address)
      return res.status(400).json({ error: "All fields are required" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      address,
    });

    await newUser.save();

    res.json({ message: "User created successfully", user: newUser });
  } catch (err) {
    console.error("Signup error:", err);
    if (err.code === 11000)
      res.status(400).json({ error: "Email already exists" });
    else res.status(500).json({ error: "Failed to create user" });
  }
});

// User Login

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "All fields are required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    // Strip password before sending back
    const { password: _, ...safeUser } = user.toObject();

    res.json({ message: "Login successful", user: safeUser });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

// ---------------- ORDER SECTION ----------------
app.post("/api/order", async (req, res) => {
  try {
    const { userId, items } = req.body;

    if (!userId || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ error: "Invalid order data" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    let totalPrice = items.reduce(
      (sum, item) => sum + item.price * (item.quantity || 1),
      0
    );
    let isPremiumDiscountApplied = false;

    if (user.ispremium) {
      totalPrice *= 0.7;
      isPremiumDiscountApplied = true;
    }

    const newOrder = new Order({
      userId: user._id,
      username: user.username,
      email: user.email,
      address: user.address,
      items,
      totalPrice,
      isPremiumDiscountApplied,
    });

    await newOrder.save();

    user.order.confirmed = newOrder._id.toString();
    await user.save();

    // ✅ Make sure the response returns the saved order
    res.json({
      message: "Order placed successfully",
      order: newOrder,
    });
  } catch (err) {
    console.error("Order placement error:", err);
    res.status(500).json({ error: "Failed to place order" });
  }
});

// Fetch all orders for a user
app.get("/api/orders/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ userId });

    if (!orders || orders.length === 0)
      return res.status(404).json({ error: "No orders found for this user" });

    res.json(orders);
  } catch (err) {
    console.error("Fetch orders error:", err);
    res.status(500).json({ error: "Failed to fetch user orders" });
  }
});

// Cancel an order by ID
app.delete("/api/order/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;

    const deletedOrder = await Order.findByIdAndDelete(orderId);

    if (!deletedOrder)
      return res.status(404).json({ error: "Order not found" });

    res.json({ message: "Order cancelled successfully", deletedOrder });
  } catch (err) {
    console.error("Error cancelling order:", err);
    res.status(500).json({ error: "Failed to cancel order" });
  }
});

// ---------------- TRAINER SECTION ----------------

// Trainer Signup
app.post("/api/trainer/signup", async (req, res) => {
  try {
    const { name, email, password, specialization, experience } = req.body;
    if (!name || !email || !password || !specialization)
      return res.status(400).json({ error: "All fields are required" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newTrainer = new Trainer({
      name,
      email,
      password: hashedPassword,
      specialization,
      experience,
    });
    await newTrainer.save();

    res.json({
      message: "Trainer registered successfully",
      trainer: newTrainer,
    });
  } catch (err) {
    if (err.code === 11000)
      res.status(400).json({ error: "Email already exists" });
    else res.status(500).json({ error: "Failed to register trainer" });
  }
});

// Trainer Login
app.get("/api/trainer/login", async (req, res) => {
  try {
    const { email, password } = req.query;
    if (!email || !password)
      return res.status(400).json({ error: "All fields are required" });

    const trainer = await Trainer.findOne({ email });
    if (!trainer) return res.status(404).json({ error: "Trainer not found" });

    const isMatch = await bcrypt.compare(password, trainer.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    res.json({ message: "Trainer login successful", trainer });
  } catch (err) {
    res.status(500).json({ error: "Trainer login failed" });
  }
});

// ---------------- TRAINER FETCH SECTION ----------------

// Fetch all trainers
app.get("/api/trainers", async (req, res) => {
  try {
    const trainers = await Trainer.find().select("-password"); // exclude password field
    res.json(trainers);
  } catch (err) {
    console.error("Error fetching trainers:", err);
    res.status(500).json({ error: "Failed to fetch trainers" });
  }
});

// Fetch a single trainer by ID
app.get("/api/trainers/:id", async (req, res) => {
  try {
    const trainer = await Trainer.findById(req.params.id).select("-password");
    if (!trainer) return res.status(404).json({ error: "Trainer not found" });
    res.json(trainer);
  } catch (err) {
    console.error("Error fetching trainer by ID:", err);
    res.status(500).json({ error: "Failed to fetch trainer" });
  }
});

//Fetch trainers by specialization
app.get("/api/trainers/specialization/:type", async (req, res) => {
  try {
    const { type } = req.params;
    const trainers = await Trainer.find({
      specialization: { $regex: new RegExp(type, "i") },
    }).select("-password");
    if (trainers.length === 0)
      return res
        .status(404)
        .json({ error: "No trainers found for that specialization" });
    res.json(trainers);
  } catch (err) {
    console.error("Error fetching trainers by specialization:", err);
    res.status(500).json({ error: "Failed to fetch trainers" });
  }
});

// Fetch all hired trainers for a specific user
app.get("/api/hired/:userEmail", async (req, res) => {
  try {
    const { userEmail } = req.params;
    const hires = await Hired.find({ userEmail });
    res.json(hires);
  } catch (err) {
    console.error("Error fetching hired trainers:", err);
    res.status(500).json({ error: "Failed to fetch hired trainers" });
  }
});

// Delete a hire entry by ID
app.delete("/api/hired/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Hired.findByIdAndDelete(id);
    if (!deleted)
      return res.status(404).json({ error: "Hire entry not found" });

    res.json({ message: "Trainer removed successfully", deleted });
  } catch (err) {
    console.error("Error removing hired trainer:", err);
    res.status(500).json({ error: "Failed to remove hired trainer" });
  }
});

// ---------------- HIRE TRAINER SECTION ----------------
app.post("/api/hire", async (req, res) => {
  try {
    const { trainerEmail, trainerName, userEmail, userName } = req.body;

    console.log("📦 Hire Payload:", req.body);

    if (!trainerEmail || !trainerName || !userEmail || !userName)
      return res.status(400).json({ error: "Missing required fields" });

    const existing = await Hired.findOne({ trainerEmail, userEmail });
    if (existing)
      return res.status(400).json({ error: "You already hired this trainer" });

    const hired = new Hired({ trainerEmail, trainerName, userEmail, userName });
    await hired.save();

    res.json({ message: "Trainer hired successfully", hired });
  } catch (err) {
    console.error("🔥 Error hiring trainer:", err);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// ---------------- ADMIN SECTION ----------------

// Admin Signup
app.post("/api/admin/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "All fields are required" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = new Admin({ email, password: hashedPassword });
    await newAdmin.save();

    res.json({ message: "Admin created successfully", admin: newAdmin });
  } catch (err) {
    if (err.code === 11000)
      res.status(400).json({ error: "Email already exists" });
    else res.status(500).json({ error: "Failed to create admin" });
  }
});

// Admin Login
app.get("/api/admin/login", async (req, res) => {
  try {
    const { email, password } = req.query;
    if (!email || !password)
      return res.status(400).json({ error: "All fields are required" });

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(404).json({ error: "Admin not found" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    res.json({ message: "Admin login successful", admin });
  } catch (err) {
    res.status(500).json({ error: "Admin login failed" });
  }
});

// ---------------- PRODUCT & OFFER SECTION ----------------

// Fetch all products
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// Fetch single product
app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// Fetch all offers
app.get("/api/offers", async (req, res) => {
  try {
    const offers = await Offer.find();
    res.json(offers);
  } catch {
    res.status(500).json({ error: "Failed to fetch offers" });
  }
});

// ---------------- START SERVER ----------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
