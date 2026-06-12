const router = require("express").Router();
const wishListController = require("../controllers/wishListController");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

router.post("/", verifyFirebaseToken, wishListController.addToWishlist);
router.get("/", verifyFirebaseToken, wishListController.getWishlist);
router.get(
  "/check/:productId",
  verifyFirebaseToken,
  wishListController.checkWishlistItem,
);
router.delete(
  "/product/:productId",
  verifyFirebaseToken,
  wishListController.removeFromWishlist,
);
router.delete("/clear", verifyFirebaseToken, wishListController.clearWishlist);

module.exports = router;
