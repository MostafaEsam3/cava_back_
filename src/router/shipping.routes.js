const express = require("express");
const shippingController = require("../controller/shipping.controller");

const shippingRouter = express.Router();

// User: get shipping cost by city
shippingRouter.get("/shipping/:city", shippingController.getShippingCost);

// Admin: get all shipping
shippingRouter.get("/shipping", shippingController.getAllShipping);

// Admin: update cost
shippingRouter.patch("/shipping/:city", shippingController.updateShippingCost);
shippingRouter.delete("/shipping/:city", shippingController.deleteShipping);

module.exports = shippingRouter;
