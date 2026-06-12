const router = require("express").Router();
const cartController = require("../controllers/cartControllers");
const { verifyToken } = require("../middleware/verifyToken");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

//router.post('/',verifyToken,cartController.addCart)
router.post("/", verifyFirebaseToken, cartController.addToCart);
router.get("/", verifyFirebaseToken, cartController.getCart);
router.put("/:itemId", verifyFirebaseToken, cartController.updateCartQuantity);
router.delete("/:itemId", verifyFirebaseToken, cartController.removeCartItem);
router.delete("/", verifyFirebaseToken, cartController.clearCart);
module.exports = router;
