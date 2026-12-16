import express from "express";
import checkAuth from "../middleware/checkAuth.js";
import {
    createComment,
    getComments,
    deleteComment
} from "../controller/commentController.js";

const router = express.Router();

router.post("/:postId", checkAuth, createComment);
router.get("/:postId", getComments);
router.delete("/:commentId", checkAuth, deleteComment);

export default router;  