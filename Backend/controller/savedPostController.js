import SavedPost from "../models/SavedPost.js";
import Post from "../models/Post.js";
// Controller for handling saved post-related operations
export const savePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const existingSavedPost = await SavedPost.findOne({
            user: req.userId,
            post: req.params.postId
        });

        if (existingSavedPost) {
            return res.status(409).json({
                success: false,
                message: "Post is already saved"
            });
        }

        const savedPost = await SavedPost.create({
            user: req.userId,
            post: req.params.postId
        });

        res.status(201).json({
            success: true,
            message: "Post saved successfully",
            savedPost
        });

    } catch (error) {
        next(error);
    }
};
// Controller for unsaving a post
export const unsavePost = async (req, res, next) => {
    try {
        const savedPost = await SavedPost.findOne({
            user: req.userId,
            post: req.params.postId
        });

        if (!savedPost) {
            return res.status(404).json({
                success: false,
                message: "Saved post not found"
            });
        }

        await SavedPost.findByIdAndDelete(savedPost._id);

        res.status(200).json({
            success: true,
            message: "Post removed from saved posts"
        });

    } catch (error) {
        next(error);
    }
};
// Controller for retrieving saved posts for the current user
export const getSavedPosts = async (req, res, next) => {
    try {
        const savedPosts = await SavedPost.find({
            user: req.userId
        })
            .populate({
                path: "post",
                populate: {
                    path: "author",
                    select: "username profileImage"
                }
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Saved posts retrieved successfully",
            savedPosts
        });

    } catch (error) {
        next(error);
    }
};