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
        price,
        discountPrice,
        description,
        sizes,
        brand,
        stock,
        colors,
      } = req.body;
      // 1, validate required fileds
      if (!name || !title || !category || !price) {
        return res.status(400).json({
          message: "Name,title and category are required fileds",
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
      // create new product
      // const newProduct= new Product(req.body); //it working but  image is not uploaded

      const newProduct = new Product({
        name,
        title,
        category,
        discountPrice,
        price,
        description,
        imageUrl,
        stock,
        brand,
        sizes: sizes ? JSON.parse(sizes) : [],
        colors: colors ? JSON.parse(colors) : [],
      });

      const savedProduct = await newProduct.save();

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: savedProduct,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },

  getAllProducts: async (req, res) => {
    try {
      const products = await Product.find().sort({ createdAt: -1 });
      if (products.length === 0) {
        return res.status(404).json({ message: "Product Not Found." });
      }
      res.status(200).json({
        success: true,
        total: products.length,
        data: products,
      });
    } catch (error) {
      res.status(500).json({
        message: "Internal Server error",
      });
    }
  },
  getSingleProduct: async (req, res) => {
    try {
      const id = req.params.id;
      const productExist = await Product.findOne({ _id: id });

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
      const productExist = await Product.findById(id);

      if (!productExist) {
        return res.status(404).json({
          message: " Product Not Found.",
        });
      }

      const updatedData = {
        ...req.body,
        imageUrl:
          req.files && req.files.length > 0
            ? req.files.map((file) => file.path)
            : productExist.imageUrl,
        sizes: req.body.sizes ? JSON.parse(req.body.sizes) : productExist.sizes,
        colors: req.body.colors
          ? JSON.parse(req.body.colors)
          : productExist.colors,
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
        message: "Internal Server error",
      });
    }
  },
  deleteProduct: async (req, res) => {
    try {
      const id = req.params.id;
      const productExist = await Product.findOne({ _id: id });

      if (!productExist) {
        return res.status(404).json({
          message: "Product is not Found",
        });
      }

      await Product.findByIdAndDelete(id);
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
