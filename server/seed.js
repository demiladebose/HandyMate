require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Category = require("./models/Category");

const categories = [
  {
    name: "Cleaning",
    slug: "cleaning",
    description: "House cleaning, deep cleaning and housekeeping",
    icon: "🧹",
  },
  {
    name: "Laundry",
    slug: "laundry",
    description: "Washing, ironing, folding, pickup and delivery",
    icon: "👕",
  },
  {
    name: "Errands",
    slug: "errands",
    description: "Grocery shopping, deliveries and running errands",
    icon: "🛒",
  },
  {
    name: "Repairs",
    slug: "repairs",
    description: "Plumbing, electrical, carpentry and maintenance",
    icon: "🔧",
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const cat of categories) {
      await Category.updateOne(
        { slug: cat.slug },
        { $setOnInsert: cat },
        { upsert: true }
      );
    }
    console.log("Categories seeded");

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (adminEmail && adminPassword) {
      const existing = await User.findOne({ email: adminEmail.toLowerCase() });
      if (!existing) {
        const hashed = await bcrypt.hash(adminPassword, 10);
        await User.create({
          fullName: "HandyMate Admin",
          email: adminEmail,
          password: hashed,
          phone: "00000000000",
          location: "Nigeria",
          role: "admin",
        });
        console.log("Admin user created");
      } else {
        console.log("Admin already exists");
      }
    } else {
      console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set, skipping admin");
    }

    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seed();
