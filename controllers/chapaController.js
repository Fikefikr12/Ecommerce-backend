const crypto = require("crypto");
const chapaService = require("../services/chapa.services");
const Payment = require("../models/payment");
const Order = require("../models/Order");

const settlePayment = async (txRef) => {
  const payment = await Payment.findOne({ txRef });

  if (!payment) throw new Error("Payment not found for txRef: " + txRef);

  if (payment.status === "success") return payment;

  const result = await chapaService.verifyTransaction(txRef);
  const data = result.data;

  if (result.status !== "success" || !data || data.status !== "success") {
    payment.status = "failed";
    payment.chapaResponse = result;
    await payment.save();

    await Order.findByIdAndUpdate(payment.orderId, { paymentStatus: "failed" });
    return payment;
  }

  if (Number(data.amount) !== Number(payment.amount)) {
    payment.status = "failed";
    payment.chapaResponse = result;
    await payment.save();
    throw new Error("Amount mismatch on verification");
  }

  payment.status = "success";
  payment.transactionId = data.reference || data.tx_ref;
  payment.chapaResponse = result;
  await payment.save();

  await Order.findByIdAndUpdate(payment.orderId, {
    paymentStatus: "paid",
    paymentMethod: "chapa",
  });

  return payment;
};

module.exports = {
  initChapaPayment: async (req, res) => {
    try {
      const userId = req.user.uid;
      const { orderId } = req.body;

      if (!orderId) {
        return res.status(400).json({
          success: false,
          message: "orderId is reuired",
        });
      }

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order is not found",
        });
      }

      if (String(order.userId) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: "Not your order",
        });
      }

      if (order.paymentStatus === "paid") {
        return res.status(400).json({
          success: false,
          message: "Order already paid",
        });
      }

      const txRef = `tx-${order._id}-${Date.now()}`;

      const payment = await Payment.create({
        orderId: order._id,
        userId,
        amount: order.total,
        currency: "ETB",
        paymentMethod: "chapa",
        txRef,
        status: "pending",
      });

      const [firstName, ...rest] = order.shippingAddress.fullName.split(" ");

      const result = await chapaService.initializeTransaction({
        amount: String(order.total),
        currency: "ETB",
        email: req.user.email || "customer@example.com",
        first_name: firstName || "Customer",
        last_name: rest.join(" ") || "-",
        phone_number: order.shippingAddress.phone,
        tx_ref: txRef,
        callback_url: `${process.env.SERVER_URL}/api/chapa/webhook`,
        return_url: `${process.env.CLIENT_URL}/payment/status?tx_ref=${txRef}`,
        "customization[title]": "Order Payment",
        "customization[description]": order.orderName || "Payment",
      });

      payment.checkoutUrl = result.data.checkout_url;
      payment.chapaResponse = result;
      await payment.save();

      res.status(200).json({
        success: true,
        checkoutUrl: result.data.checkout_url,
        txRef,
      });
    } catch (error) {
      console.log("CHAPA INIT ERROR:", error.response?.data || error.message);
      res.status(500).json({
        success: false,
        message:
          error.response?.data?.message || "Payment initialization failed",
      });
    }
  },
  verifyChapaPayment: async (req, res) => {
    try {
      const { txRef } = req.params;
      const payment = await settlePayment(txRef);
      res.status(200).json({ success: true, data: payment });
    } catch (error) {
      console.log("CHAPA VERIFY ERROR:", error.message);
      res.status(400).json({ success: false, message: error.message });
    }
  },
  chapaWebhook: async (req, res) => {
    try {
      const signature =
        req.headers["chapa-signature"] || req.headers["x-chapa-signature"];

      const hash = crypto
        .createHmac("sha256", process.env.CHAPA_WEBHOOK_SECRET)
        .update(req.rawBody || JSON.stringify(req.body))
        .digest("hex");

      if (!signature || hash !== signature) {
        console.log("CHAPA WEBHOOK: invalid signature");
        return res
          .status(401)
          .json({ success: false, message: "Invalid signature" });
      }

      const { tx_ref } = req.body;
      await settlePayment(tx_ref);
      res.status(200).json({ success: true });
    } catch (error) {
      console.log("CHAPA WEBHOOK ERROR:", error.message);
      res.status(200).json({ success: true }); // avoid retry storms
    }
  },
};
