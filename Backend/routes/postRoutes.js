import express from "express";
import checkAuth, { optionalAuth } from "../middleware/checkAuth.js";
import {createPost, getPosts,getPostById,updatePost,deletePost,getMyPosts,likePost,unlikePost,viewPost} from "../controller/postController.js";
import upload from "../middleware/upload.js";
// Backend/routes/postRoutes.js
const router = express.Router();
// Routes for creating, retrieving, updating, deleting, liking/unliking, and viewing posts
router.post("/", checkAuth, upload.single("image"), createPost);
router.get("/", optionalAuth, getPosts);
router.get("/my-posts", checkAuth, getMyPosts);
router.get("/:id", getPostById);
router.put("/:id", checkAuth, upload.single("image"), updatePost);
router.delete("/:id", checkAuth, deletePost);
router.put("/:id/like", checkAuth, likePost);
router.delete("/:id/like", checkAuth, unlikePost);
router.post("/:id/view", viewPost);

export default router;
