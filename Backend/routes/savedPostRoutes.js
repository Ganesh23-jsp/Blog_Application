import express from "express";
import checkAuth from "../middleware/checkAuth.js";
import {
    savePost,
    unsavePost,
    getSavedPosts
} from "../controller/savedPostController.js";
// Backend/routes/savedPostRoutes.js
const router = express.Router();
// Routes for saving, unsaving, and retrieving saved posts
router.post("/:postId", checkAuth, savePost);
router.delete("/:postId", checkAuth, unsavePost);
router.get("/", checkAuth, getSavedPosts);

export default router;