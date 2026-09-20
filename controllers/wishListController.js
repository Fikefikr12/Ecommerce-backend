const Wishlist = require("../models/wishlist");
const Product = require("../models/Product");

module.exports = {
  // ADD TO WISHLIST
  addToWishlist: async (req, res) => {
    try {
      const userId = req.user.uid;

      const { productId } = req.body;

      // check product
      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      // find wishlist
      let wishlist = await Wishlist.findOne({ userId });

      // create wishlist if not exists
      if (!wishlist) {
        wishlist = new Wishlist({
          userId,
          products: [],
        });
      }

      // check duplicate product
      const existingProduct = wishlist.products.find(
        (item) => item.toString() === productId,
      );

      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: "Product already in wishlist",
        });
      }

      // add product
      wishlist.products.push(productId);

      await wishlist.save();

      res.status(200).json({
        success: true,
        message: "Product added to wishlist",
        data: wishlist,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // GET USER WISHLIST
  getWishlist: async (req, res) => {
    try {
      const userId = req.user.uid;

      const wishlist = await Wishlist.findOne({ userId }).populate("products");

      // no wishlist
      if (!wishlist) {
        return res.status(200).json({
          success: true,
          results: 0,
          data: [],
        });
      }

      res.status(200).json({
        success: true,
        results: wishlist.products.length,
        data: wishlist.products,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // REMOVE FROM WISHLIST
  removeFromWishlist: async (req, res) => {
    try {
      const userId = req.user.uid;

      const productId = req.params.productId;

      const wishlist = await Wishlist.findOne({ userId });

      if (!wishlist) {
        return res.status(404).json({
          success: false,
          message: "Wishlist not found",
        });
      }

      // remove product
      wishlist.products = wishlist.products.filter(
        (item) => item.toString() !== productId,
      );

      await wishlist.save();

      res.status(200).json({
        success: true,
        message: "Product removed from wishlist",
        data: wishlist,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // CLEAR WISHLIST
  clearWishlist: async (req, res) => {
    try {
      const userId = req.user.uid;

      const wishlist = await Wishlist.findOne({ userId });

      if (!wishlist) {
        return res.status(404).json({
          success: false,
          message: "Wishlist not found",
        });
      }

      wishlist.products = [];

      await wishlist.save();

      res.status(200).json({
        success: true,
        message: "Wishlist cleared successfully",
        data: wishlist,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // CHECK PRODUCT IN WISHLIST
  checkWishlistItem: async (req, res) => {
    try {
      const userId = req.user.uid;

      const productId = req.params.productId;

      const wishlist = await Wishlist.findOne({ userId });

      if (!wishlist) {
        return res.status(200).json({
          success: true,
          exists: false,
        });
      }

      const exists = wishlist.products.some(
        (item) => item.toString() === productId,
      );

      res.status(200).json({
        success: true,
        exists,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
};
