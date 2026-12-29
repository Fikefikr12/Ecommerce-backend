const Category = require("../models/category");

module.exports = {
  createCategory: async (req, res) => {
    try {
      const { name, description, isActive, isFeatured, parentId } = req.body;

      // validate
      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Category name is required",
        });
      }

      const existingCategory = await Category.findOne({ name: name.trim() });

      if (existingCategory) {
        return res.status(409).json({
          success: false,
          message: "Category already exist",
        });
      }

      let parentCategory = null;

      if (parentId) {
        parentCategory = await Category.findById(parentId);

        if (!parentCategory) {
          return res.status(404).json({
            success: false,
            message: "Parent category not found",
          });
        }

        // Only allow one level of subcategories.
        if (parentCategory.parentId) {
          return res.status(400).json({
            success: false,
            message: "Nested subcategories are not allowed",
          });
        }
      }

      // handle image upload

      let image = [];
      // use uploaded file if provided    // cloudinary urls
      if (req.files && req.files.length > 0) {
        image = req.files.map((file) => file.path);
      }
      // require at least one image
      if (image.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please upload at least one image",
        });
      }

      const category = new Category({
        name: name.trim(),
        image,
        description: description || "",
        isActive: isActive !== undefined ? isActive : true,
        isFeatured: isFeatured ?? false,
        parentId: parentCategory?._id ?? null,
      });

      const savedCategory = await category.save();

      res.status(201).json({
        success: true,
        message: "Category created Successfully",
        data: savedCategory,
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
