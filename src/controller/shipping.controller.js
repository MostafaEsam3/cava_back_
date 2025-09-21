const handlerAsync = require("../middleware/handlerAsync");
const shippingModel = require("../model/shipping.model");

// Get shipping by city
exports.getShippingCost = handlerAsync(async (req, res, next) => {
  const { city } = req.params;

  let shipping;

  if (["Cairo", "Giza"].includes(city)) {
    // لو المدينة Cairo أو Giza نجيبها من الـ DB
    shipping = await shippingModel.findOne({ city });
  } else {
    // أي مدينة تانية نرجع Other
    shipping = await shippingModel.findOne({ city: "Other" });
    console.log(shipping);
    
  }

//   if (!shipping) {
//     return res.status(404).json({ message: "Shipping not found" });
//   }

  res.status(200).json({
    message: "Shipping cost retrieved",
    city, 
    cost: shipping.cost
  });
});



exports.updateShippingCost = handlerAsync(async (req, res, next) => {
  const { city } = req.params;          // المدينة اللي بنبحث بيها
  const { newCity, cost } = req.body;   // المدينة الجديدة + التكلفة

  let shipping = await shippingModel.findOne({ city });

  if (shipping) {
    // لو موجود → اعمله update
    shipping.city = newCity || city;
    if (cost !== undefined) shipping.cost = cost;
    await shipping.save();

    return res.status(200).json({
      message: "Shipping updated successfully",
      shipping
    });
  } else {
    // لو مش موجود → اعمله create جديد
    shipping = await shippingModel.create({
      city: newCity || city,
      cost
    });

    return res.status(201).json({
      message: "Shipping created successfully",
      shipping
    });
  }
});

// Admin: get all
exports.getAllShipping = handlerAsync(async (req, res, next) => {
  const shipping = await shippingModel.find();
  res.status(200).json({
    message: "All shipping costs",
    shipping
  });
});

// Admin: delete shipping
exports.deleteShipping = handlerAsync(async (req, res, next) => {
  const { city } = req.params;

  const shipping = await shippingModel.findOneAndDelete({ city });

  if (!shipping) {
    return res.status(404).json({ message: "Shipping not found" });
  }

  res.status(200).json({
    message: "Shipping deleted successfully",
    city: shipping.city
  });
});