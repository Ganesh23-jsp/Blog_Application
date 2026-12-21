import express from "express";
import checkAuth from "../middleware/checkAuth.js";
import requireAdmin from "../middleware/requireAdmin.js";
import {
    getOverview,
    getAnalytics,
    listUsers,
    setUserBlocked,
    deleteUser,
    listPosts,
    adminDeletePost,
    listComments,
    adminDeleteComment
} from "../controller/adminController.js";

const router = express.Router();

// Every admin route needs a valid token AND the admin role (checked in the database).
router.use(checkAuth, requireAdmin);
// Admin routes:
router.get("/overview", getOverview);
router.get("/analytics", getAnalytics);
// User management routes:
router.get("/users", listUsers);
router.patch("/users/:id/status", setUserBlocked);
router.delete("/users/:id", deleteUser);
// Post management routes:
router.get("/posts", listPosts);
router.delete("/posts/:id", adminDeletePost);
// Comment management routes:
router.get("/comments", listComments);
router.delete("/comments/:id", adminDeleteComment);

export default router;
