const router = require("express").Router();

const addressController = require("../controllers/addressController");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

// Protect all address routes
router.use(verifyFirebaseToken);

// Create Address
router.post("/", addressController.createAddress);

// Get All Addresses one person adresses
router.get("/", addressController.getAllAddresses);

// git all address admin
router.get("/admin/all", addressController.getAllAddressesAdmin);

// Get Single Address
router.get("/:id", addressController.getAddress);

// Update Address
router.put("/:id", addressController.updateAddress);

// Delete Address
router.delete("/:id", addressController.deleteAddress);

// Select Default Address
router.patch("/:id/select", addressController.selectAddress);

module.exports = router;
