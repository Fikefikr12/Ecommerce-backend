const mongoose = require("mongoose");

const ProductAttributeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    values: {
      type: [String],
      default: [],
    },
  },
  { _id: false },
);

const ProductVariationSchema = new mongoose.Schema({
  attributeValues: {
    type: Map,
    of: String,
    default: {},
  },

  image: {
    type: String,
    default: "",
  },

  sku: {
    type: String,
    default: "",
  },

  price: {
    type: Number,
    required: true,
  },

  salePrice: {
    type: Number,
    default: 0,
  },

  stock: {
    type: Number,
    default: 0,
  },
});

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    brand: { type: String, trim: true, default: "" },
    thumbnail: {
      type: String,
      default: "",
    },

    sku: {
      type: String,
      default: "",
    },
    price: { type: Number, required: true },

    salePrice: {
      type: Number,
      default: 0,
    },
    stock: {
      type: Number,
      default: 0,
    },
    imageUrl: { type: [String], required: true },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    productAttributes: {
      type: [ProductAttributeSchema],
      default: [],
    },

    productVariations: {
      type: [ProductVariationSchema],
      default: [],
    },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Product", ProductSchema);
