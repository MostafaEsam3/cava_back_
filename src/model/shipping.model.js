const mongoose = require("mongoose");

const shippingSchema = new mongoose.Schema({
  city: {
    type: String,
    enum: ["Cairo", "Giza", "Other"], 
    required: true,
    unique: true
  },
  cost: {
    type: Number,
    required: true,
    min: 0
  }
}, {
  timestamps: true
});

const shippingModel = mongoose.model("shipping", shippingSchema);
module.exports = shippingModel;
