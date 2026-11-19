const express = require("express");
const router = express.Router();
const chapaController = require("../controllers/chapaController");
const auth = require("../middleware/verifyFirebaseToken");

router.post("/init", auth, chapaController.initChapaPayment);
router.get("/verify/:txRef", auth, chapaController.verifyChapaPayment);
router.post("/webhook", chapaController.chapaWebhook);
module.exports = router;
