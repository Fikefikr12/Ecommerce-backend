const { request } = require("express");
const Product = require("../models/Product");

module.exports = {
  createProduct: async (req, res) => {
    // const newProduct= await Product.create(req.body);
    // or short method 😂

    try {
      const {
        name,
        title,
        category,
        description,
        brand,
        thumbnail,
        sku,
        price,
        salePrice,
        stock,
        isFeatured,
        productAttributes,
        productVariations,
      } = req.body;
      // 1, validate required fileds
      if (!name || !title || !category || price == null) {
        return res.status(400).json({
          success: false,
          message: "Name, title, category, and price are required.",
        });
      }
      // 2️⃣ Check if product already exists (example: by name)
      const existingProduct = await Product.findOne({ name });
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: "Product already exists",
        });
      }
      // image path // cloudinary image urls

      let imageUrl = [];
      // local storage logic
      // imageUrl = [`http://localhost:3000/uploads/${req.file.filename}`];
      if (req.files && req.files.length > 0) {
        imageUrl = req.files.map((file) => file.path);
      }

      // Parse JSON
      // ==========================
      const parsedAttribtes = productAttributes
        ? JSON.parse(productAttributes)
        : [];
      const parsedVariation = productVariations
        ? JSON.parse(productVariations)
        : [];

      // create new product
      // const newProduct= new Product(req.body); //it working but  image is not uploaded

      const newProduct = new Product({
        name,
        title,
        category,
        description,
        brand,
        price,
        salePrice,
        imageUrl,
        stock,
        sku,
        isFeatured,
        thumbnail,
        productAttributes: parsedAttribtes,
        productVariations: parsedVariation,
      });

      const savedProduct = await newProduct.save();

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: savedProduct,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },

  getAllProducts: async (req, res) => {
    try {
      // const products = await Product.find().sort({ createdAt: -1 });
      // if (products.length === 0) {
      //   return res.status(404).json({ message: "Product Not Found." });
      // }
      // res.status(200).json({
      //   success: true,
      //   total: products.length,
      //   data: products,
      // });
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 0; // 0=all products

      let query = Product.find().sort({ createdAt: -1 });

      if (limit > 0) {
        const skip = (page - 1) * limit;
        query = query.skip(skip).limit(limit);
      }

      const products = await query;
      const total = await Product.countDocuments();

      res.status(200).json({
        success: true,
        total,
        page,
        limit,
        data: products,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        message: "Internal Server error",
      });
    }
  },
  getSingleProduct: async (req, res) => {
    try {
      const id = req.params.id;
      const productExist = await Product.findOne({ _id: id });
      // equivalent
      //  const product = await Product.findById(req.params.id);

      if (!productExist) {
        return res.status(404).json({
          message: " Product Not Found.",
        });
      }
      const product = await Product.findById(id);
      const { __v, createdAt, ...productData } = product._doc;
      res.status(200).json({
        success: true,
        data: productData,
      });
    } catch (error) {
      res.status(500).json({
        message: "Internal Server error",
      });
    }
  },
  updateProduct: async (req, res) => {
    try {
      const id = req.params.id;
      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          message: " Product Not Found.",
        });
      }

      let imageUrl = product.imageUrl;
      if (req.files && req.files.length > 0) {
        imageUrl = req.files.map((file) => file.path);
      }

      const updatedData = {
        ...req.body,
        imageUrl: imageUrl,
        productAttributes: req.body.productAttributes
          ? JSON.parse(req.body.productAttributes)
          : product.productAttributes,

        productVariations: req.body.productVariations
          ? JSON.parse(req.body.productVariations)
          : product.productVariations,
      };

      const updatedProduct = await Product.findByIdAndUpdate(id, updatedData, {
        new: true,
        runValidators: true,
      });
      res.status(200).json({
        success: true,
        message: "product updated Successfully",
        data: updatedProduct,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },
  deleteProduct: async (req, res) => {
    try {
      // const id = req.params.id;
      // const productExist = await Product.findOne({ _id: id });

      const product = await Product.findById(req.params.id);

      if (!product) {
        return res.status(404).json({
          message: "Product is not Found",
        });
      }

      await Product.deleteOne({ _id: req.params.id });
      res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
      res.status(500).json({
        message: "Internal Server error",
      });
    }
  },
  searchProducts: async (req, res) => {
    try {
      const key = req.query.key;
      if (!key) {
        return res.status(400).json({
          success: false,
          message: "Search key is required",
        });
      }

      const products = await Product.find({
        $or: [
          { name: { $regex: key, $options: "i" } },
          { title: { $regex: key, $options: "i" } },
          { category: { $regex: key, $options: "i" } },
        ],
      });
      res.status(200).json({
        success: true,
        results: products.length,
        data: products,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
};
