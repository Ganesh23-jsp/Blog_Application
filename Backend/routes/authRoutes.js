// Connects each /api/auth URL to its controller function.
import express from "express";
import { registerUser, loginUser, forgotPassword, verifyOTP, resetPassword, googleLogin } from "../controller/authController.js";
import { loginLimiter } from "../middleware/loginLimiter.js";

const router = express.Router();

// Account creation and sign-in (password login is rate limited).
router.post("/register", registerUser);
router.post("/login", loginLimiter, loginUser);
// Sign in with Google.
router.post("/google", googleLogin);
// Password reset, in three steps.
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPassword);

export default router;
