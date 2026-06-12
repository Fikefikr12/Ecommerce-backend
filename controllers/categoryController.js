const Category = require("../models/category");

module.exports = {
  createCategory: async (req, res) => {
    try {
      const { name, image, description, isActive } = req.body;

      // validate
      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Category name is required",
        });
      }

      const existingCategory = await Category.findOne({ name });

      if (existingCategory) {
        return res.status(409).json({
          success: false,
          message: "Category already exist",
        });
      }

      const category = await Category.create({
        name: name.trim(),
        image,
        description,
        isActive,
      });

      res.status(201).json({
        success: true,
        message: "Category created Successfully",
        data: category,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },
  getAllCategory: async (req, res) => {
    try {
      const category = await Category.find().sort({ createdAt: -1 });

      if (category.length === 0) {
        return res.status(404).json({
          message: "category Not Found.",
        });
      }

      res.status(200).json({
        success: true,
        total: category.length,
        data: category,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },

  getCategory: async (req, res) => {
    try {
      const id = req.params.id;

      const category = await Category.findById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category is not found",
        });
      }

      res.status(200).json({
        success: true,
        data: category,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },
  updateCategory: async (req, res) => {
    try {
      const id = req.params.id;

      const category = await Category.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "category is not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Category updated successfully",
        data: category,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },
  // DELETE CATEGORY
  deleteCategory: async (req, res) => {
    try {
      const category = await Category.findById(req.params.id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      await category.deleteOne();

      res.status(200).json({
        success: true,
        message: "Category deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },
};
