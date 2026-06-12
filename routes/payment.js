const router = require("express").Router();
const paymentController = require("../controllers/paymentController");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

router.post("/", verifyFirebaseToken,paymentController.createPayment);
router.get("/", paymentController.getAllPayments);
router.get("/", verifyFirebaseToken, paymentController.getUserPayments);
router.get("/:id", paymentController.getSinglePayment);
router.put("/:id", paymentController.updatePaymentStatus);
router.delete("/:id", paymentController.deletePayment);

module.exports = router;
