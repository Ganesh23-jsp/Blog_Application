// Backend/routes/commentRoutes.js
import express from "express";
import checkAuth from "../middleware/checkAuth.js";
import {
    createComment,
    getComments,
    deleteComment
} from "../controller/commentController.js";
// Routes for creating, retrieving, and deleting comments on posts
const router = express.Router();
// Create a new comment on a post (requires authentication)
router.post("/:postId", checkAuth, createComment);
router.get("/:postId", getComments);
router.delete("/:commentId", checkAuth, deleteComment);

export default router;  