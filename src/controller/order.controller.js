
const handlerAsync = require("../middleware/handlerAsync");
const orderModel = require("../model/order.model");
const cartModel = require("../model/cart.model");
const productModel = require('../model/product.model');


const removeAuthCart = async (cartId) => {
    await cartModel.findByIdAndDelete(cartId);
}

const decreaseFromStock = async (productId,quantity) => {
    const product = await productModel.findById(productId);
    product.stock -= quantity;
    product.save();
}



// exports.createOrder = handlerAsync(async (req, res, next) => {  

//     const { products } = req.body;
//     if (!products || products.length === 0) {
//         return next(new Error("Cart is empty"));
//     }

//     let totalPrice = 0;
//     for (let item of products) {
//         const product = await productModel.findById(item.productId);
//         if (!product) return next(new Error("Product not found"));

//         if (item.quantity > product.stock) {
//             return next(new Error("Quantity exceeds stock"));
//         }

//         totalPrice += (product.finalPrice || product.priceBeforeDiscount) * item.quantity;
//     }

//     const order = await orderModel.create({
//         // userId: req.user._id,
//         products,
//         OrderPrice: totalPrice
//     });

//     for (let item of products) {
//         const product = await productModel.findById(item.productId);
//         product.stock -= item.quantity;
//         await product.save();
//     }

//     res.status(201).json({
//         message: "Order Created Successfully",
//         order
//     });
// });
exports.createOrder = handlerAsync(async (req, res, next) => {  
    const { products } = req.body;
    if (!products || products.length === 0) {
        return next(new Error("Cart is empty"));
    }
    console.log(req.body);
    

    let totalPrice = 0;

    // تحقق من stock لكل منتج وحجم
    for (let item of products) {
        const product = await productModel.findById(item.productId);
        if (!product) return next(new Error("Product not found"));

        // تأكد إن الحجم موجود
        if (!product.sizes[item.size]) {
            return next(new Error(`Size ${item.size} not available for product ${product.name}`));
        }

        // تحقق من الكمية المطلوبة
        if (item.quantity > product.sizes[item.size]) {
            return next(new Error(`Quantity exceeds stock for size ${item.size}`));
        }

        // احسب السعر
        totalPrice += (product.finalPrice || product.priceBeforeDiscount) * item.quantity;
    }
const formattedProducts = products.map(item => ({
        product: item.productId, // Rename productId to product
        quantity: item.quantity,
        size: item.size // Include size if needed (see note below)
    }));
    // أنشئ الأوردر
    const order = await orderModel.create({
        // userId: req.user._id,
        username:req.body.username,
        address:req.body.address,
        phoneNumber:req.body.phoneNumber,
        products:formattedProducts,
        OrderPrice: totalPrice
    });

    // نقص stock لكل حجم
    for (let item of products) {
        const product = await productModel.findById(item.productId);
        product.sizes[item.size] -= item.quantity;

        // تحديث stock العام
        product.stock = Object.values(product.sizes).reduce((acc, val) => acc + val, 0);

        await product.save();
    }

    res.status(201).json({
        message: "Order Created Successfully",
        order
    });
});

// PATCH /api/orders/:id/status
exports.updateOrderStatus = handlerAsync(async (req, res, next) => {
    const order = await orderModel.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status }, 
        { new: true, runValidators: true }
    );

    if (!order) {
        return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
        message: "Order Status Updated",
        order
    });
});

// GET /api/orders/admin
exports.getAllOrders = handlerAsync(async (req, res, next) => {
    const orders = await orderModel.find()
        .populate('products.product'); // Populates product details
console.log( orders);

    res.status(200).json({
        message: "All Orders",
        orders
    });
});

// // GET /api/orders/user/:id
// exports.getOrdersByUserId = handlerAsync(async (req, res, next) => {
//     const orders = await orderModel.find({ 'products.product': req.params.id })
//         .populate('products.product'); // Populates product details

//     res.status(200).json({
//         message: "User Orders",
//         orders
//     });
// });
// GET /api/orders/:id
exports.getOrderById = handlerAsync(async (req, res, next) => {
    const order = await orderModel.findById(req.params.id)
        .populate('products.product'); // Populates product details

    if (!order) {
        return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
        message: "Order Details",
        order
    });
});

// DELETE /api/orders/:id
exports.deleteOrder = handlerAsync(async (req, res, next) => {
    const order = await orderModel.findById(req.params.id);

    if (!order) {
        return res.status(404).json({ message: "Order not found" });
    }

    // Optional: restore stock if you want
    // order.products.forEach(async (item) => {
    //     const product = await productModel.findById(item.product);
    //     product.sizes[item.size] += item.quantity;
    //     product.stock = Object.values(product.sizes).reduce((acc, val) => acc + val, 0);
    //     await product.save();
    // });

    await orderModel.findByIdAndDelete(req.params.id);

    res.status(200).json({
        message: "Order deleted successfully",
    });
});
