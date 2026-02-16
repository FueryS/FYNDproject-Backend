// gymbackend/seedTrainers.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Trainer = require("./models/TrainerSchema");

const trainers = [
  {
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    password: "Pass@1234",
    specialization: "Strength Training",
    experience: 8,
    clients: [],
    role: "trainer",
  },
  {
    name: "Neha Kapoor",
    email: "neha.kapoor@example.com",
    password: "Neha@2024",
    specialization: "Yoga",
    experience: 6,
    clients: [],
    role: "trainer",
  },
  {
    name: "Rohit Mehra",
    email: "rohit.mehra@example.com",
    password: "Rohit#fit9",
    specialization: "CrossFit",
    experience: 5,
    clients: [],
    role: "trainer",
  },
  {
    name: "Priya Singh",
    email: "priya.singh@example.com",
    password: "Priya!2024",
    specialization: "Pilates",
    experience: 4,
    clients: [],
    role: "trainer",
  },
  {
    name: "Karan Patel",
    email: "karan.patel@example.com",
    password: "Karan@fit7",
    specialization: "HIIT",
    experience: 7,
    clients: [],
    role: "trainer",
  },
  {
    name: "Sneha Rao",
    email: "sneha.rao@example.com",
    password: "Sneha$321",
    specialization: "Cardio & Endurance",
    experience: 3,
    clients: [],
    role: "trainer",
  },
  {
    name: "Vikram Joshi",
    email: "vikram.joshi@example.com",
    password: "VikramStrong9",
    specialization: "Bodybuilding",
    experience: 9,
    clients: [],
    role: "trainer",
  },
  {
    name: "Maya Iyer",
    email: "maya.iyer@example.com",
    password: "MayaNutri10",
    specialization: "Nutrition Coach",
    experience: 10,
    clients: [],
    role: "trainer",
  },
  {
    name: "Aditya Verma",
    email: "aditya.verma@example.com",
    password: "AdityaRehab6",
    specialization: "Rehabilitation",
    experience: 6,
    clients: [],
    role: "trainer",
  },
  {
    name: "Sana Khan",
    email: "sana.khan@example.com",
    password: "SanaFlex2",
    specialization: "Mobility & Flexibility",
    experience: 2,
    clients: [],
    role: "trainer",
  },
];

async function seed() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/efitness";
  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB:", uri);

    // OPTIONAL: clear trainers collection first
    // await Trainer.deleteMany({});
    // console.log("Cleared trainers collection");

    for (const t of trainers) {
      // skip if email already exists (prevents duplicate-key error)
      const exists = await Trainer.findOne({ email: t.email });
      if (exists) {
        console.log("Skipped (exists):", t.email);
        continue;
      }

      const hashed = await bcrypt.hash(t.password, 10);
      const doc = new Trainer({
        name: t.name,
        email: t.email.toLowerCase(),
        password: hashed,
        specialization: t.specialization,
        experience: t.experience,
        clients: [],
        role: "trainer",
      });
      await doc.save();
      console.log("Inserted:", t.email);
    }

    console.log("Seeding completed.");
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

seed();
