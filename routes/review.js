const router = require("express").Router();
const reviewController = require("../controllers/reviewController");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

router.post("/", verifyFirebaseToken, reviewController.createReview);
// all reviews for product
router.get("/product/:productId", reviewController.getProductReviews);
router.get("/:id", reviewController.getSingleReview);
router.get("/product/:productId/rating", reviewController.getAverageRating);
router.put("/:id", verifyFirebaseToken, reviewController.updateReview);
router.delete("/:id", verifyFirebaseToken, reviewController.deleteReview);

module.exports = router;
