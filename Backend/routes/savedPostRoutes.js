import express from "express";
import checkAuth from "../middleware/checkAuth.js";
import {
    savePost,
    unsavePost,
    getSavedPosts
} from "../controller/savedPostController.js";

const router = express.Router();

router.post("/:postId", checkAuth, savePost);
router.delete("/:postId", checkAuth, unsavePost);
router.get("/", checkAuth, getSavedPosts);

export default router;