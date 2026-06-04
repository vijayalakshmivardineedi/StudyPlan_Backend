const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { auth } = require("../middleware/auth");

// Public routes (no authentication required)
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected routes (authentication required)
router.post("/logout", auth, authController.logout);
router.post("/logout-all", auth, authController.logoutAll);
router.get("/me", auth, authController.getProfile);
router.patch("/me", auth, authController.updateProfile);
router.post("/change-password", auth, authController.changePassword);
router.delete("/me", auth, authController.deleteAccount);

module.exports = router;
