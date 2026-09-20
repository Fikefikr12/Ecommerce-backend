const Banner = require("../models/banner");

module.exports = {
  // CREATE
  createBanner: async (req, res) => {
    try {
      const { isActive, targetScreen } = req.body;

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Banner image is required",
        });
      }

      const banner = new Banner({
        imageUrl: req.file.path,
        isActive,
        targetScreen,
      });

      await banner.save();

      res.status(201).json({
        success: true,
        message: "Banner created successfully",
        data: banner,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // GET ALL
  getAllBanners: async (req, res) => {
    try {
      const banners = await Banner.find().sort({
        createdAt: -1,
      });

      res.status(200).json({
        success: true,
        count: banners.length,
        data: banners,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // GET ACTIVE BANNERS
  getActiveBanners: async (req, res) => {
    try {
      const banners = await Banner.find({
        isActive: true,
      }).sort({
        createdAt: -1,
      });

      res.status(200).json({
        success: true,
        count: banners.length,
        data: banners,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // GET SINGLE
  getBanner: async (req, res) => {
    try {
      const banner = await Banner.findById(req.params.id);

      if (!banner) {
        return res.status(404).json({
          success: false,
          message: "Banner not found",
        });
      }

      res.status(200).json({
        success: true,
        data: banner,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // UPDATE
  updateBanner: async (req, res) => {
    try {
      const { isActive, targetScreen } = req.body;

      const updateData = {
        isActive,
        targetScreen,
      };

      if (req.file) {
        updateData.imageUrl = req.file.path;
      }

      const banner = await Banner.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true,
      });

      if (!banner) {
        return res.status(404).json({
          success: false,
          message: "Banner not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Banner updated successfully",
        data: banner,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // DELETE
  deleteBanner: async (req, res) => {
    try {
      const banner = await Banner.findByIdAndDelete(req.params.id);

      if (!banner) {
        return res.status(404).json({
          success: false,
          message: "Banner not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Banner deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },
};
