const mongoose = require("mongoose");
const Category = require("../models/category");
const ProductCategory = require("../models/productCategory");

module.exports = {
  // GET PARENT CATEGORY WITH SUBCATEGORIES AND PRODUCTS
  getSubCategoriesWithProducts: async (req, res) => {
    try {
      const { categoryId } = req.params;

      const limit = Math.max(0, parseInt(req.query.limit, 10) || 4);

      // Validate ID
      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID",
        });
      }

      // Find parent category
      const parentCategory = await Category.findOne({
        _id: categoryId,
        parentId: null,
        isActive: true,
      }).lean();

      if (!parentCategory) {
        return res.status(404).json({
          success: false,
          message: "Parent category not found",
        });
      }

      // Find active subcategories
      const subCategories = await Category.find({
        parentId: parentCategory._id,
        isActive: true,
      })
        .sort({ createdAt: -1 })
        .lean();

      if (subCategories.length === 0) {
        return res.status(200).json({
          success: true,
          parentCategory,
          total: 0,
          data: [],
        });
      }

      // Get all subcategory IDs
      const categoryIds = subCategories.map((category) => category._id);

      // Find products linked to these subcategories
      const productCategories = await ProductCategory.find({
        categoryId: { $in: categoryIds },
      })
        .populate({
          path: "productId",
          model: "Product",
        })
        .lean();

      // Group products by subcategory
      const result = subCategories.map((category) => {
        const products = productCategories
          .filter(
            (item) => item.categoryId.toString() === category._id.toString(),
          )
          .map((item) => item.productId)
          .filter(Boolean);

        // Remove duplicate products
        const uniqueProducts = [
          ...new Map(
            products.map((product) => [product._id.toString(), product]),
          ).values(),
        ];

        return {
          category,
          totalProducts: uniqueProducts.length,
          products:
            limit === 0 ? uniqueProducts : uniqueProducts.slice(0, limit),
        };
      });

      return res.status(200).json({
        success: true,
        parentCategory,
        total: result.length,
        data: result,
      });
    } catch (error) {
      console.error("Get subcategories with products error:", error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },

  // GET ALL PRODUCTS OF A PARTICULAR SUBCATEGORY
  getProductsBySubCategory: async (req, res) => {
    try {
      const { subcategoryId } = req.params;

      const page = Math.max(1, parseInt(req.query.page, 10) || 1);

      const limit = Math.max(1, parseInt(req.query.limit, 10) || 12);

      if (!mongoose.Types.ObjectId.isValid(subcategoryId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subcategory ID",
        });
      }

      // Ensure this is actually a subcategory
      const subcategory = await Category.findOne({
        _id: subcategoryId,
        isActive: true,
        parentId: { $ne: null },
      }).lean();

      if (!subcategory) {
        return res.status(404).json({
          success: false,
          message: "Subcategory not found",
        });
      }

      const skip = (page - 1) * limit;

      const [productCategories, total] = await Promise.all([
        ProductCategory.find({
          categoryId: subcategory._id,
        })
          .populate({
            path: "productId",
            model: "Product",
          })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),

        ProductCategory.countDocuments({
          categoryId: subcategory._id,
        }),
      ]);

      const products = productCategories
        .map((item) => item.productId)
        .filter(Boolean);

      return res.status(200).json({
        success: true,
        category: subcategory,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        data: products,
      });
    } catch (error) {
      console.error("Get products by subcategory error:", error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },
};
