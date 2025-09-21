const express = require('express')
const config = require('dotenv')
const morgan = require('morgan')
const mongoose = require('mongoose')
const cors = require('cors') // استدعاء cors
const path = require('path');

const globalErrorHandler = require('./src/middleware/globalErrorHandler')

const authRouter = require('./src/router/auth.routes')
const categroyRouter = require('./src/router/category.routes')
const productRouter = require('./src/router/product.routes')
const couponRouter = require('./src/router/coupon.routes')
const cartRouter = require('./src/router/cart.routes')
const orderRouter = require('./src/router/order.routes')
const shippingRouter = require('./src/router/shipping.routes')


config.config({
    path:'./config.env'
})

const app = express()
app.use(cors());

app.use(express.json())
app.use(morgan('dev'))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

mongoose.connect(
  "mongodb+srv://mostafaesam3001_db_user:2FTyNA55HzbJVSGN@cava.sakdfpz.mongodb.net/test?retryWrites=true&w=majority",
  {
    useNewUrlParser: true,
    useUnifiedTopology: true
  }
)
.then(() => console.log("✅ Connected to MongoDB Atlas"))
.catch(err => console.error("❌ Connection error:", err));


// app.use(authRouter);
app.use(categroyRouter);
app.use(productRouter)
app.use(couponRouter)
app.use(cartRouter)
app.use(orderRouter)
app.use( shippingRouter);

app.use(globalErrorHandler);


app.listen(process.env.PORT, () => console.log(`Example app listening on port ${process.env.PORT}!`))