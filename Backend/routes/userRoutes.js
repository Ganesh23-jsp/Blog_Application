import express from "express";
// Backend/routes/userRoutes.js
import checkAuth from "../middleware/checkAuth.js";
import { updateProfile } from "../controller/userController.js";
import { getProfile } from "../controller/userController.js";
import { changePassword } from "../controller/userController.js";
const router = express.Router();
router.get("/profile", checkAuth, getProfile);
router.put("/profile", checkAuth, updateProfile);
router.put("/change-password", checkAuth, changePassword);
export default router;