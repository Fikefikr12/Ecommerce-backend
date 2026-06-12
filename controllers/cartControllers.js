const Cart = require("../models/Cart");
const Product = require("../models/Product");

module.exports = {
  addToCart: async (req, res) => {
    try {
      console.log("USER:", req.user);
      console.log("BODY:", req.body);
      const userId = req.user.uid;

      const { productItem, quantity, selectedSize, selectedColor } = req.body;

      // check product
      const product = await Product.findById(productItem);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      // find cart
      let cart = await Cart.findOne({ userId });

      // create cart if item
      if (!cart) {
        cart = new Cart({ userId, items: [] });
      }

      // check existing item
      const existingItem = cart.items.find(
        (item) =>
          item.productItem.toString() === productItem &&
          item.selectedSize === selectedSize &&
          item.selectedColor === selectedColor,
      );

      if (existingItem) {
        existingItem.quantity += quantity || 1;

        existingItem.subtotal = existingItem.quantity * product.price;
      } else {
        cart.items.push({
          productItem,
          quantity: quantity || 1,
          selectedSize,
          selectedColor,
          subtotal: (quantity || 1) * product.price,
        });
      }

      // calculate totals
      cart.totalPrice = cart.items.reduce(
        (acc, item) => acc + item.subtotal,
        0,
      );

      cart.totalItems = cart.items.reduce(
        (acc, item) => acc + item.quantity,
        0,
      );

      await cart.save();

      res.status(201).json({
        success: true,
        message: "Product added to cart",
        data: cart,
      });
    } catch (error) {
      console.log("ADD TO CART ERROR:", error.message); // see exact error in terminal
      res.status(500).json({
        success: false,
        message: error.message, // ✅ see what's actually failing
      });
    }
  },
  getCart: async (req, res) => {
    try {
      const userId = req.user.uid;

      const cart = await Cart.findOne({ userId }).populate("items.productItem");

      if (!cart) {
        return res.status(404).json({
          success: false,
          message: "Cart is empty",
        });
      }

      res.status(200).json({
        success: true,
        size: cart.items.length,
        data: cart,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  removeCartItem: async (req, res) => {
    try {
      const userId = req.user.uid;

      const itemId = req.params.itemId;

      const cart = await Cart.findOne({ userId });

      if (!cart) {
        return res.status(404).json({
          success: false,
          message: "Cart not found",
        });
      }

      // remove item
      cart.items = cart.items.filter((item) => item._id.toString() !== itemId);

      // recalculate totals
      cart.totalPrice = cart.items.reduce(
        (acc, item) => acc + item.subtotal,
        0,
      );

      cart.totalItems = cart.items.reduce(
        (acc, item) => acc + item.quantity,
        0,
      );

      await cart.save();

      res.status(200).json({
        success: true,
        message: "Item removed from cart",
        data: cart,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  clearCart: async (req, res) => {
    try {
      const userId = req.user.uid;

      const cart = await Cart.findOne({ userId });
      if (!cart) {
        return res.status(404).json({
          success: false,
          message: "Cart not found",
        });
      }

      cart.items = [];

      cart.totalPrice = 0;
      cart.totalItems = 0;

      await cart.save();
      res.status(200).json({
        success: true,
        message: "Cart cleared successfully",
      });
    } catch (e) {
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },
  updateCartQuantity: async (req, res) => {
    try {
      const userId = req.user.uid;

      const itemId = req.params.itemId;

      const { quantity } = req.body;

      const cart = await Cart.findOne({ userId }).populate("items.productItem");

      if (!cart) {
        return res.status(404).json({
          success: false,
          message: "Cart not found",
        });
      }
      // to find item
      const item = cart.items.find((item) => item._id.toString() === itemId);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Item not found",
        });
      }

      // prevent invalid quantity
      if (quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be at least 1",
        });
      }
      item.quantity = quantity;
      item.subtotal = quantity * item.productItem.price;

      // recalculate totals
      cart.totalPrice = cart.items.reduce(
        (acc, item) => acc + item.subtotal,
        0,
      );

      cart.totalItems = cart.items.reduce(
        (acc, item) => acc + item.quantity,
        0,
      );

      await cart.save();
      res.status(200).json({
        success: true,
        message: "Quantity updated",
        data: cart,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },
};
