const multer = require('multer');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const handlerAsync = require('../middleware/handlerAsync');
const productModel = require('../model/product.model');

const multerStorage = multer.diskStorage({
    destination: (req,file,cb) => {
        cb(null,'uploads/product')
    },
    filename:(req,file,cb) => {
        const ext = file.mimetype.split('/')[1];
        cb(null,`products_${uuidv4()}_${Date.now()}_.${ext}`)
    }
})

const multerFilter = (req,file,cb) => {
    if(file.mimetype.startsWith('image')){
        cb(null,true)
    }else{
        cb(new Error("Must Be Upload type of Image"),false)
    }
}

const upload = multer({
    storage:multerStorage,
    fileFilter:multerFilter
})


exports.uploadMutipleImage = upload.array('images');

exports.getAllProduct = handlerAsync(async (req,res,next)=>{
    const limit = req.query.limit || 10;
    const page = req.query.page || 1;

    const countDocument = await productModel.countDocuments();
    const allPages = Math.ceil(countDocument / limit);

    const skip = (page - 1) * limit;

    // const products = await productModel.find().skip(skip).limit(limit);
      const products = await productModel
    .find()
    .skip(skip)
    .limit(limit)
    .populate("category", "name"); 

    res.json({
        data:{
            allPages,
            page:page*1,
            products
        }
    })
});

exports.getProductById = handlerAsync(async (req,res,next)=>{
    const product = await productModel.find({
        _id:req.params.id
    })
    res.json({
        product
    })
});

exports.getProductsByCategoryId = handlerAsync(async (req,res,next)=>{
    console.log(req.params)
    const products = await productModel.find({
        category:req.params.catId
    })
    res.json({
        products
    })
});



// exports.addProduct = handlerAsync(async (req,res,next)=>{ 
//     let arrImages = [];
//     if(req.body.images){
//     req.files.forEach(element => {
//         arrImages.push(element.filename)
//     });
// }
//     const product = await productModel.create({
//         name: req.body.name,
//         priceBeforeDiscount: req.body.priceBeforeDiscount,
//         images : arrImages,
//          category : req.body.category
        
//     })

//     res.status(201).json({
//         message: "product Created",
//         product
//     })
// })

exports.addProduct = handlerAsync(async (req,res,next)=>{ 
    let arrImages = [];

    if (req.files && req.files.length > 0) {
        req.files.forEach(element => {
            arrImages.push(element.filename);
        });
    }

    const product = await productModel.create({
        name: req.body.name,
        priceBeforeDiscount: req.body.priceBeforeDiscount,
        finalPrice:req.body.finalPrice,
        images : arrImages,
        category : req.body.category,
        sizes: req.body.sizes ? JSON.parse(req.body.sizes) : product.sizes,
    });

    res.status(201).json({
        message: "product Created",
        product
    });
});


// exports.updateProduct = handlerAsync(async (req,res,next)=>{
//     const product = await productModel.findById(req.params.id);
//     let productUpdate;
//     if(req.files.length > 0){
//         product.images.forEach(element => {
//             if(fs.existsSync(`uploads/product/${element}`)){
//                 fs.unlinkSync(`uploads/product/${element}`)
//             }
//         });
//         let arrImages = [];
//         req.files.forEach(element => {
//             arrImages.push(element.filename)
//         });
//         productUpdate =  await productModel.findByIdAndUpdate(product._id,{
//             name:req.body.name,
//             images:arrImages,
//             category:req.body.category || product.category,
//             stock:req.body.stock || product.stock,
//             finalPrice:req.body.finalPrice,
//             priceBeforeDiscount:req.body.priceBeforeDiscount

//         },{runValidators: true,new:true})
//     }else{
//         productUpdate = await productModel.findByIdAndUpdate(product._id,{
//             name:req.body.name,
//             category:req.body.category || product.category,
//             stock:req.body.stock || product.stock,
//             finalPrice:req.body.finalPrice,
//             priceBeforeDiscount:req.body.priceBeforeDiscount,
//             images:arrImages,


//         },{runValidators: true,new:true})
//     }

//     res.status(202).json({
//         message:"Product Updated",
//         productUpdate
//     });
// })
exports.updateProduct = handlerAsync(async (req, res, next) => {
    const product = await productModel.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    let productUpdate;

    // 🟢 الحالة 1: صور جديدة مبعوتة → دمج مع القديم
    if (req.files && req.files.length > 0) {
        const newImages = req.files.map(file => file.filename);
        const mergedImages = [...product.images, ...newImages];
        productUpdate = await productModel.findByIdAndUpdate(
            product._id,
            {
                name: req.body.name,
                images: mergedImages,
                category: req.body.category || product.category,
                stock: req.body.stock || product.stock,
                finalPrice: req.body.finalPrice,
                priceBeforeDiscount: req.body.priceBeforeDiscount,
                slug:req.body.slug,
        sizes: req.body.sizes ? JSON.parse(req.body.sizes) : product.sizes,
            },
            { runValidators: true, new: true }
        );
    } 
    // 🔴 الحالة 2: user عايز يمسح الصور → فيه key images لكن من غير ملفات
    else if (req.body.images !== undefined && (!req.files || req.files.length === 0)) {
        // مسح الصور القديمة من السيرفر
        product.images.forEach(element => {
            const filePath = `uploads/product/${element}`;
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });

        productUpdate = await productModel.findByIdAndUpdate(
            product._id,
            {
                name: req.body.name,
                category: req.body.category || product.category,
                stock: req.body.stock || product.stock,
                finalPrice: req.body.finalPrice,
                priceBeforeDiscount: req.body.priceBeforeDiscount,
                 slug:req.body.slug,
                         sizes: req.body.sizes ? JSON.parse(req.body.sizes) : product.sizes,

                images: [], // فضي الصور
            },
            { runValidators: true, new: true }
        );
    } 
    // ⚪ الحالة 3: مفيش key images → متغيرش الصور
    else {
        productUpdate = await productModel.findByIdAndUpdate(
            product._id,
            {
                name: req.body.name,
                category: req.body.category || product.category,
                stock: req.body.stock || product.stock,
                finalPrice: req.body.finalPrice,
                slug:req.body.slug,
                        sizes: req.body.sizes ? JSON.parse(req.body.sizes) : product.sizes,

                priceBeforeDiscount: req.body.priceBeforeDiscount
            },
            { runValidators: true, new: true }
        );
    }

    res.status(202).json({
        message: "Product Updated",
        productUpdate
    });
});




exports.deleteProduct = handlerAsync(async(req,res,next)=>{
    const product = await productModel.findByIdAndDelete(req.params.id)
    product.images.forEach((element)=>{
        fs.unlinkSync(`uploads/product/${element}`)
    })
    res.status(204).json({})
})

