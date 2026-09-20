const router = require("express").Router();
const categoryController = require("../controllers/categoryController");
const upload = require("../uploads/upload");

router.post("/", upload.array("images", 5), categoryController.createCategory);
router.get("/:id", categoryController.getCategory);
router.get("/", categoryController.getAllCategory);
router.put("/:id", categoryController.updateCategory);
router.delete("/:id", categoryController.deleteCategory);

module.exports = router;
