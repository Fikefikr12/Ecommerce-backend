const Payment = require("../models/payment");
const Order = require("../models/Order");

module.exports = {
  createPayment: async (req, res) => {
    try {
      const userId = req.user.uid;

      const { orderId, amount, paymentMethod, transactionId } = req.body;

      // check order

      const order = await Order.findById(orderId);

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      if (!orderId || !amount || !paymentMethod) {
        return res.status(400).json({
          success: false,
          message: "Required fields are missing",
        });
      }
      // prevent duplicate payment
      const existingPayment = await Payment.findOne({
        transactionId,
      });

      if (existingPayment && transactionId) {
        return res.status(400).json({
          success: false,
          message: "Transaction already exists",
        });
      }
      // create payment
      const newPayment = new Payment({
        orderId,
        userId,
        amount,
        paymentMethod,
        transactionId,
      });

      const savedPayment = await newPayment.save();

      res.status(201).json({
        success: true,
        message: "Payment created successfully",
        data: savedPayment,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  // GET USER PAYMENTS
  getUserPayments: async (req, res) => {
    try {
      const userId = req.user.uid;

      const payments = await Payment.find({ userId })
        .populate("orderId")
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        results: payments.length,
        data: payments,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  getSinglePayment: async (req, res) => {
    try {
      const paymentId = req.params.id;

      // const payment = await Payment.findById(paymentId)
      //   .populate("userId", "name username email")
      //   .populate("orderId");
      const payment = await Payment.findById(paymentId).populate("orderId");

      if (!payment) {
        return res.status(404).json({
          success: false,
          message: "Payment not found",
        });
      }

      res.status(200).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  getAllPayments: async (req, res) => {
    try {
      const payments = await Payment.find()
        .populate("orderId")
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        results: payments.length,
        data: payments,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  updatePaymentStatus: async (req, res) => {
    try {
      const paymentId = req.params.id;

      const { status } = req.body;

      // validate status
      const validStatus = ["pending", "success", "failed"];

      if (!validStatus.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
        });
      }

      const payment = await Payment.findById(paymentId);

      if (!payment) {
        return res.status(404).json({
          success: false,
          message: "Payment not found",
        });
      }

      // update payment
      payment.status = status;

      await payment.save();

      // OPTIONAL:
      // update order paymentStatus too
      if (status === "success") {
        await Order.findByIdAndUpdate(payment.orderId, {
          paymentStatus: "paid",
        });
      }

      res.status(200).json({
        success: true,
        message: "Payment status updated",
        data: payment,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  deletePayment: async (req, res) => {
    try {
      const paymentId = req.params.id;

      const payment = await Payment.findById(paymentId);

      if (!payment) {
        return res.status(404).json({
          success: false,
          message: "Payment not found",
        });
      }

      await Payment.findByIdAndDelete(paymentId);

      res.status(200).json({
        success: true,
        message: "Payment deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  verifyPayment: async (req, res) => {
    try {
      const { transactionId } = req.body;

      if (!transactionId) {
        return res.status(400).json({
          success: false,
          message: "Transaction ID is required",
        });
      }

      const payment = await Payment.findOne({
        transactionId,
      }).populate("orderId");

      if (!payment) {
        return res.status(404).json({
          success: false,
          message: "Payment not found",
        });
      }

      if (payment.status === "success") {
        return res.status(200).json({
          success: true,
          message: "Payment already verified",
          data: payment,
        });
      }

      payment.status = "success";

      await payment.save();

      await Order.findByIdAndUpdate(
        payment.orderId._id,
        {
          paymentStatus: "paid",
        },
        { new: true },
      );

      res.status(200).json({
        success: true,
        message: "Payment verified successfully",
        data: payment,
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
