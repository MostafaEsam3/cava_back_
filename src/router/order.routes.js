const express = require('express');
// const authController = require('../controller/auth.controller')
const orderController = require('../controller/order.controller')
const checkCartNotFound  = require('../middleware/checkCartNotFound')
const orderRouter = express.Router();


// orderRouter.use(authController.auth);

orderRouter.post('/cashOrder',orderController.createOrder);
orderRouter.get('/orders/admin',orderController.getAllOrders);
orderRouter.get('/orders/:id',orderController.getOrderById);
orderRouter.patch('/orders/:id/status',orderController.updateOrderStatus);
orderRouter.delete('/orders/:id',orderController.deleteOrder);



// orderRouter.post('/online-payment',checkCartNotFound,orderController.paymentStripe);


module.exports = orderRouter