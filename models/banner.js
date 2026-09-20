const mongoose = require("mongoose");

const BannerSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Screen/Page name
    targetScreen: {
      type: String,
      enum: [
        "order",
        "cart",
        "favorites",
        "search",
        "settings",
        "userAddress",
        "checkout",
      ],
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Banner", BannerSchema);
