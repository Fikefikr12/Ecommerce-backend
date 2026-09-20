const router = require("express").Router();
const bannerController = require("../controllers/bannerController");
const upload = require("../uploads/upload");

// Create banner
router.post("/", upload.single("image"), bannerController.createBanner);

// Get all banners
router.get("/", bannerController.getAllBanners);

// Get active banners only
router.get("/active", bannerController.getActiveBanners);

// Get single banner
router.get("/:id", bannerController.getBanner);

// Update banner
router.put("/:id", upload.single("image"), bannerController.updateBanner);

// Delete banner
router.delete("/:id", bannerController.deleteBanner);

module.exports = router;
