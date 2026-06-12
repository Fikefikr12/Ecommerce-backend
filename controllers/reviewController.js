const Review = require("../models/review");
const Product = require("../models/Product");

module.exports = {
  createReview: async (req, res) => {
    try {
      const userId = req.user.uid;

      const { productId, rating, comment } = req.body;

      // validate
      const productExist = await Product.findById(productId);

      if (!productExist) {
        return res.status(400).json({
          success: false,
          message: "Product is not found",
        });
      }
      // console.log("User UID:", req.user.uid);

      const existReview = await Review.findOne({
        userId,
        productId,
      });

      if (existReview) {
        return res.status(400).json({
          success: false,
          message: "You already reviewed this product",
        });
      }

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: "Rating must be between 1 and 5",
        });
      }

      const newReview = new Review({
        productId,
        userId,
        rating,
        comment,
      });
      const savedReview = await newReview.save();

      res.status(201).json({
        success: true,
        message: "Review added successfully",
        data: savedReview,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },
  getProductReviews: async (req, res) => {
    try {
      const productId = req.params.productId;

      const reviews = await Review.find({ productId })
        .populate("userId", "name username profileImage")
        .sort({ createdAt: -1 });

      // no reviews
      if (reviews.length === 0) {
        return res.status(404).json({
          success: false,
          message: "No reviews found for this product",
        });
      }

      res.status(200).json({
        success: true,
        results: reviews.length,
        data: reviews,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },
  getSingleReview: async (req, res) => {
    try {
      const reviewId = req.params.id;

      const review = await Review.findById(reviewId)
        .populate("userId", "name username profileImage")
        .populate("productId");

      if (!review) {
        return res.status(404).json({
          success: false,
          message: "Review not found",
        });
      }

      res.status(200).json({
        success: true,
        data: review,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },
  updateReview: async (req, res) => {
    try {
      const reviewId = req.params.id;

      const review = await Review.findById(reviewId);

      if (!review) {
        return res.status(404).json({
          success: false,
          message: "Review not found",
        });
      }

      // optional security
      // allow only owner
      if (review.userId.toString() !== req.user.uid) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const { rating } = req.body;

      // validate rating if provided
      if (rating !== undefined && (rating < 1 || rating > 5)) {
        return res.status(400).json({
          success: false,
          message: "Rating must be between 1 and 5",
        });
      }

      const updatedReview = await Review.findByIdAndUpdate(
        reviewId,
        {
          ...req.body,
        },
        {
          new: true,
          runValidators: true,
        },
      );

      res.status(200).json({
        success: true,
        message: "Review updated successfully",
        data: updatedReview,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },
  deleteReview: async (req, res) => {
    try {
      const reviewId = req.params.id;

      const review = await Review.findById(reviewId);

      if (!review) {
        return res.status(404).json({
          success: false,
          message: "Review not found",
        });
      }

      // optional security
      if (review.userId.toString() !== req.user.uid) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized",
        });
      }

      await Review.findByIdAndDelete(reviewId);

      res.status(200).json({
        success: true,
        message: "Review deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server error",
      });
    }
  },

  // GET AVERAGE RATING
  getAverageRating: async (req, res) => {
    try {
      const productId = req.params.productId;

      const reviews = await Review.find({ productId });

      if (reviews.length === 0) {
        return res.status(200).json({
          success: true,
          averageRating: 0,
          totalReviews: 0,
        });
      }

      const totalRating = reviews.reduce(
        (acc, review) => acc + review.rating,
        0,
      );

      const averageRating = totalRating / reviews.length;

      res.status(200).json({
        success: true,
        averageRating: averageRating.toFixed(1),
        totalReviews: reviews.length,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
};
