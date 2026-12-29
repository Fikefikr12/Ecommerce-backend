const router = require("express").Router();
const userController = require("../controllers/userControllers");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");
const upload = require("../uploads/upload");

router.post("/", upload.array("images", 5), userController.createUser);
// admin
router.get("/", userController.getAllUsers);
// get logged in user
router.get("/me", verifyFirebaseToken, userController.getCurrentUser);
// Single user
router.get("/:id", userController.getSingleUser);
router.put("/:id", upload.array("images", 1), userController.updateUser);
router.patch("/:id/role", userController.changeUserRole);
router.delete("/:id", userController.deleteUser);

module.exports = router;
