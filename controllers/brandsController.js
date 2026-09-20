const Brand = require("../models/brand");

module.exports = {
  // Create Brand
  createBrand: async (req, res) => {
    try {
      const { name, isFeatured } = req.body;

      const brandExists = await Brand.findOne({ name });

      if (brandExists) {
        return res.status(400).json({
          success: false,
          message: "Brand already exists",
        });
      }
      // single image to upload from file to cloudinary
      let image = "";
      if (req.file) {
        image = req.file.path;
      }

      const brand = await Brand.create({
        name,
        image,
        isFeatured,
      });

      res.status(201).json({
        success: true,
        data: brand,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // Get All Brands
  getAllBrands: async (req, res) => {
    try {
      const brands = await Brand.find().sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        total: brands.length,
        data: brands,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // Featured Brands
  getFeaturedBrands: async (req, res) => {
    try {
      const brands = await Brand.find({
        isFeatured: true,
      });

      res.status(200).json({
        success: true,
        total: brands.length,
        data: brands,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // Get Brand By Id
  getBrandById: async (req, res) => {
    try {
      const brand = await Brand.findById(req.params.id);

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: "Brand not found",
        });
      }

      res.status(200).json({
        success: true,
        data: brand,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // Update Brand
  updateBrand: async (req, res) => {
    try {
      const brand = await Brand.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: "Brand not found",
        });
      }

      res.status(200).json({
        success: true,
        data: brand,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // Delete Brand
  deleteBrand: async (req, res) => {
    try {
      const brand = await Brand.findByIdAndDelete(req.params.id);

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: "Brand not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Brand deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
};
