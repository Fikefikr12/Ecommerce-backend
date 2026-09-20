const router = require("express").Router();
const brandController = require("../controllers/brandsController");
const upload = require("../uploads/upload");

router.post("/", upload.single("image"), brandController.createBrand);

router.get("/", brandController.getAllBrands);

router.get("/featured", brandController.getFeaturedBrands);

router.get("/:id", brandController.getBrandById);

router.put("/:id", upload.single("image"), brandController.updateBrand);

router.delete("/:id", brandController.deleteBrand);

module.exports = router;
