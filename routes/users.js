const router = require("express").Router();
const userController = require("../controllers/userControllers");
const verifyFirebaseToken = require("../middleware/verifyFirebaseToken");

router.post("/", userController.createUser);
// admin
router.get("/", userController.getAllUsers);
// get logged in user
router.get("/me", verifyFirebaseToken, userController.getCurrentUser);
// Single user
router.get("/:id", userController.getSingleUser);
router.put("/:id", userController.updateUser);
router.patch("/:id/role", userController.changeUserRole);
router.delete("/:id", userController.deleteUser);

module.exports = router;
