const mongoose = require('mongoose')
const slugify = require('slugify')

const productSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,'Product must have Name'],
        unique:true
    },
    slug:String,
    priceBeforeDiscount:{
        type:Number,
        min:1,
        required:[true,'Product Must have a Price']
    },
    finalPrice:{
        type:Number,
        min:1
    },
    images:{
        type:Array,
         required:[true,'Must be upload Images'],
        min:1
    },
    category:{
        type:mongoose.Types.ObjectId,
        ref:'category',
         required:[true,'Must be assign to Category']
    },
    stock:{
        type:Number,
        default:1
    },
    sizes: {
        S: { type: Number, default: 0, min: 0 },
        M: { type: Number, default: 0, min: 0 },
        L: { type: Number, default: 0, min: 0 },
        XL: { type: Number, default: 0, min: 0 },
        XXL: { type: Number, default: 0, min: 0 }
    },
 
})

productSchema.pre('save',function(next){
    if (this.isNew || this.isModified('name')) {
        this.slug = slugify(this.name, { lower: true });
    }
  this.stock = Object.values(this.sizes).reduce((acc, val) => acc + val, 0);

    next()
})

productSchema.pre(/^findOneAndUpdate/,function(next){
    if(this._update.slug){
        this._update.slug = slugify(this._update.name,{lower:true})
    }
      if(this._update.sizes){
        const totalStock = Object.values(this._update.sizes).reduce((acc, val) => acc + val, 0);
        this._update.stock = totalStock;
    }

    next();
})


const productModel = mongoose.model('product',productSchema);

module.exports = productModel;
// Product schema (productName, slug, priceAfterDiscount, finalPrice, image, category, stock)