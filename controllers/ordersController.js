const Order = require("../models/Order");
const Cart = require("../models/Cart");
// const Product = require("../models/Product");

module.exports = {
  // CREATE ORDER
  createOrder: async (req, res) => {
    try {
      const userId = req.user.uid;

      const { shippingAddress, paymentMethod, deliveryFee } = req.body;

      // NEW: validate input
      const ALLOWED = ["cash_on_delivery", "telebirr", "chapa", "cbe"];

      if (!ALLOWED.includes(paymentMethod)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment method",
        });
      }

      const a = shippingAddress || {};
      if (!a.fullName || !a.phone || !a.city || !a.street) {
        return res.status(400).json({
          success: false,
          message: "Shipping address is incomplete",
        });
      }
      // find user cart
      const cart = await Cart.findOne({ userId }).populate("items.productItem");

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Cart is empty",
        });
      }

      // create order items
      const orderItems = cart.items
        .filter((item) => item.productItem)
        .map((item) => ({
          productId: item.productItem._id,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          selectedImage: item.selectedImage || "",
          price: item.unitPrice > 0 ? item.unitPrice : item.productItem.price,
        }));

      // subtotal
      const subtotal = orderItems.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0,
      );

      // total
      const total = subtotal + (deliveryFee || 0);

      // generate order name
      const orderName = `ORD-${Date.now()}`;
      // create order
      const newOrder = new Order({
        userId,
        items: orderItems,
        shippingAddress,
        paymentMethod,
        subtotal,
        deliveryFee: deliveryFee || 0,
        total,
        orderName,
      });

      const savedOrder = await newOrder.save();

      // OPTIONAL:
      // clear cart after order
      cart.items = [];
      await cart.save();

      res.status(201).json({
        success: true,
        message: "Order created successfully",
        data: savedOrder,
      });
    } catch (error) {
      console.log("CREATE ORDER ERROR:", error.message); // <-- see exact error
      console.log(error.stack);
      res.status(500).json({
        success: false,
        message: error.message, // <-- return actual error in dev
      });
    }
  },

  // GET USER ORDERS
  getUserOrders: async (req, res) => {
    try {
      const userId = req.user.uid;

      const orders = await Order.find({ userId })
        .populate("items.productId")
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        results: orders.length,
        data: orders,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // GET SINGLE ORDER
  getSingleOrder: async (req, res) => {
    try {
      const orderId = req.params.id;

      const order = await Order.findById(orderId)
        //  .populate("userId")
        .populate("items.productId");

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      res.status(200).json({
        success: true,
        data: order,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // GET ALL ORDERS (ADMIN)
  getAllOrders: async (req, res) => {
    try {
      const orders = await Order.find()
        //.populate("userId")
        .populate("items.productId")
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        results: orders.length,
        data: orders,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // UPDATE ORDER STATUS
  updateOrderStatus: async (req, res) => {
    try {
      const orderId = req.params.id;

      const { orderStatus } = req.body;

      const validStatuses = [
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ];

      if (!validStatuses.includes(orderStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status",
        });
      }

      const updatedOrder = await Order.findByIdAndUpdate(
        orderId,
        { orderStatus },
        { new: true },
      );

      if (!updatedOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Order status updated",
        data: updatedOrder,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // UPDATE PAYMENT STATUS
  updatePaymentStatus: async (req, res) => {
    try {
      const orderId = req.params.id;

      const { paymentStatus } = req.body;

      const validPaymentStatus = ["pending", "paid", "failed"];

      if (!validPaymentStatus.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
        });
      }

      const updatedOrder = await Order.findByIdAndUpdate(
        orderId,
        { paymentStatus },
        { new: true },
      );

      res.status(200).json({
        success: true,
        message: "Payment status updated",
        data: updatedOrder,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // CANCEL ORDER
  cancelOrder: async (req, res) => {
    try {
      const orderId = req.params.id;

      const order = await Order.findById(orderId);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      order.orderStatus = "cancelled";

      await order.save();

      res.status(200).json({
        success: true,
        message: "Order cancelled successfully",
        data: order,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // DELETE ORDER
  deleteOrder: async (req, res) => {
    try {
      const orderId = req.params.id;

      const order = await Order.findById(orderId);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      await Order.findByIdAndDelete(orderId);

      res.status(200).json({
        success: true,
        message: "Order deleted successfully",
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
