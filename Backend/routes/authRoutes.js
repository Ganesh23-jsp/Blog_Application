import express from "express";
import { registerUser, loginUser, forgotPassword, verifyOTP, resetPassword } from "../controller/authController.js";
import { loginLimiter } from "../middleware/loginLimiter.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginLimiter, loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPassword);

export default router;
