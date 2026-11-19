const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    userId: {
      type: String,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: "ETB",
    },

    paymentMethod: {
      type: String,
      enum: ["cash_on_delivery", "telebirr", "chapa", "cbe", "card"],
      required: true,
    },

    // what YOU generate and send to Chapa
    txRef: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },

    // Chapa's own reference, filled in after verify
    transactionId: {
      type: String,
      unique: true,
      sparse: true,
    },

    checkoutUrl: {
      type: String,
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },

    chapaResponse: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Payment", PaymentSchema);
