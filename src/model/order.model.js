const mongoose = require('mongoose')

const orderSchema = mongoose.Schema({
    // userId:{
    //     type:mongoose.Types.ObjectId,
    //     ref:'user',
    //     required:[true,"Required User"]
    // },
     username: {
        type: String,
        required: [true, "Username is required"]
    },
    address: {
        type: String,
        required: [true, "Address is required"]
    },
    phoneNumber: {
        type: String,
        required: [true, "Phone number is required"]
    },
    status: {  
        type: String,
        enum: ['Order Placed', 'On the way(Shipped)', 'Delivered', 'Returned'],
        default: 'Order Placed'
    },
   products:[{
    product:{ type: mongoose.Types.ObjectId, ref:'product' }, // reference للموديل
    quantity:{ type: Number, default:1, min:1 },
    size: { type: String, required: true } // size مستقل هنا
}],
    OrderPrice:{
        type:Number,
        min:0
    },
    currency:{
        type:String,
        default:'usd'
    },
    token:{
        type:String
    }
},{
    timestamps: true
});

const orderModel = mongoose.model('order',orderSchema)

module.exports = orderModel;