const router = require("express").Router();
const productController = require("../controllers/productsControllers");
const upload = require("../uploads/upload");

// create

router.post("/", upload.array("images", 5), productController.createProduct);
//router.post('/',productController.createProduct)
router.get("/", productController.getAllProducts);
router.get("/search", productController.searchProducts);
router.get("/:id", productController.getSingleProduct);
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);
router.post("/link-category", productController.linkProductToCategory);

module.exports = router;
