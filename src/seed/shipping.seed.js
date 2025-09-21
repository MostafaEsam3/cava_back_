const mongoose = require("mongoose");
const shippingModel = require("../model/shipping.model");

const seedShipping = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/ecommerceo"); 
    // await shippingModel.deleteMany();

    await shippingModel.insertMany([
      { city: "Cairo", cost: 30 },
      { city: "Giza", cost: 40 },
      { city: "Other", cost: 60 }
    ]);

    console.log("✅ Shipping seeded successfully");
    process.exit();
  } catch (err) {
    console.error("❌ Error seeding shipping:", err);
    process.exit(1);
  }
};

seedShipping();
