const router = require("express").Router();
const orderController = require("../controllers/ordersController");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

router.post("/", verifyFirebaseToken, orderController.createOrder);
// get logged in user orders
router.get("/my-orders", verifyFirebaseToken, orderController.getUserOrders);
// GET ALL ORDERS (ADMIN)
router.get("/admin/all", orderController.getAllOrders);
// GET SINGLE ORDER
router.get("/:id", orderController.getSingleOrder);
router.put("/:id/status", orderController.updateOrderStatus);
router.put("/:id/payment", orderController.updatePaymentStatus);
router.put("/:id/cancel", orderController.cancelOrder);
router.delete("/:id", orderController.deleteOrder);

module.exports = router;
