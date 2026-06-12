const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema(
  {
    userId: {
      // type:mongoose.Schema.Types.ObjectId,....for mongodb
      // ref: 'User',
      type: String,
      required: true,
      unique: true,
    },
    items: [
      {
        productItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
        },
        selectedSize: {
          type: String,
        },
        selectedColor: {
          type: String,
        },
        subtotal: {
          type: Number,
          default: 0,
        },
      },
    ],
    totalPrice: {
      type: Number,
      default: 0,
    },
    totalItems: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Cart", CartSchema);
