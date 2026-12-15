import express from "express";
import checkAuth from "../middleware/checkAuth.js";
import { createPost, getPosts, getPostById, updatePost, deletePost, getMyPosts, likePost } from "../controller/postController.js";
import upload from "../middleware/upload.js";
const router = express.Router();

router.post("/", checkAuth, upload.single("image"), createPost);
router.get("/", getPosts);
router.get("/my-posts", checkAuth, getMyPosts);
router.get("/:id", getPostById);
router.put("/:id", checkAuth, upload.single("image"), updatePost);
router.delete("/:id", checkAuth, deletePost);
router.put("/:id/like", checkAuth, likePost);

export default router;