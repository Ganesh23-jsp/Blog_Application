import Comment from "../models/Comment.js";
import Post from "../models/Post.js";   
// Controller for handling comment-related operations
export const createComment = async (req, res, next) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment text is required"
            });
        }
        const post = await Post.findById(req.params.postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }
        const comment = await Comment.create({
            post: req.params.postId,
            author: req.userId,
            text
        });
        await comment.populate("author", "username profileImage");
        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment
        });
    } catch (error) {
        next(error);
    }
};
// Controller for retrieving comments for a specific post
export const getComments = async (req, res, next) => {
    try {
        const comments = await Comment.find({
            post: req.params.postId
        })
            .populate("author", "username profileImage")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Comments retrieved successfully",
            comments
        });

    } catch (error) {
        next(error);
    }
};
// Controller for deleting a comment
export const deleteComment = async (req, res, next) => {
    try {
        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        if (comment.author.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this comment"
            });
        }

        await Comment.findByIdAndDelete(req.params.commentId);

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};