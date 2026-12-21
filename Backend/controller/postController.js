import Post from "../models/Post.js";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";
import { CATEGORIES, DEFAULT_CATEGORY, PULSE_MAX, charCount } from "../config/postRules.js";
import { deletePostsAndRelated } from "../utils/cascade.js";
// Controller for handling post-related operations
const fail = (res, status, message) =>
    res.status(status).json({ success: false, message });

const text = (value) => (value ?? "").toString().trim();

export const createPost = async (req, res, next) => {
    try {
        const type = req.body.type === "pulse" ? "pulse" : "article";
        const title = text(req.body.title);
        const content = text(req.body.content);
        const category = text(req.body.category) || DEFAULT_CATEGORY;

        if (!CATEGORIES.includes(category)) {
            return fail(res, 400, "Unknown category");
        }

        if (type === "pulse") {
            if (req.file) return fail(res, 400, "A pulse is text only");
            if (!content) return fail(res, 400, "A pulse needs some text");
            if (charCount(content) > PULSE_MAX) {
                return fail(res, 400, `A pulse can have at most ${PULSE_MAX} characters`);
            }
        } else if (!content && !req.file) {
            return fail(res, 400, "A post must contain text or an image");
        }

        let imageUrl = "";
        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            imageUrl = result.secure_url;
        }

        const post = await Post.create({
            author: req.userId,
            type,
            title: type === "pulse" ? "" : title,
            content,
            category,
            imageUrl
        });

        await post.populate("author", "username profileImage");

        res.status(201).json({
            success: true,
            message: "Post created successfully",
            post
        });
    } catch (error) {
        next(error);
    }
};
// Controller for retrieving posts with optional filters
export const getPosts = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.type === "pulse") filter.type = "pulse";
        if (req.query.type === "article") filter.type = { $ne: "pulse" };
        if (CATEGORIES.includes(req.query.category)) filter.category = req.query.category;

        const posts = await Post.find(filter)
            .select("+likedBy")
            .populate("author", "username profileImage")
            .sort({ createdAt: -1 });

        const postsWithLikeStatus = posts.map((post) => {
            const postData = post.toObject();
            postData.isLikedByCurrentUser = Boolean(
                req.userId && post.likedBy.some((userId) => userId.toString() === req.userId)
            );
            delete postData.likedBy;
            return postData;
        });

        res.status(200).json({
            success: true,
            message: "Posts retrieved successfully",
            posts: postsWithLikeStatus
        });
    } catch (error) {
        next(error);
    }
};
// Controller for retrieving a single post by ID
export const getPostById = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id).populate("author", "username profileImage");
        if (!post) {
            return fail(res, 404, "Post not found");
        }

        res.status(200).json({
            success: true,
            message: "Post retrieved successfully",
            post
        });
    } catch (error) {
        next(error);
    }
};
// Controller for updating a post
export const updatePost = async (req, res, next) => {
    try {
        const existingPost = await Post.findById(req.params.id);

        if (!existingPost) {
            return fail(res, 404, "Post not found");
        }

        if (existingPost.author.toString() !== req.userId) {
            return fail(res, 403, "You are not authorized to update this post");
        }

        const isPulse = existingPost.type === "pulse";

        if (req.body.title !== undefined && !isPulse) {
            existingPost.title = text(req.body.title);
        }

        if (req.body.content !== undefined) {
            existingPost.content = text(req.body.content);
        }

        if (req.body.category !== undefined) {
            const category = text(req.body.category);
            if (!CATEGORIES.includes(category)) return fail(res, 400, "Unknown category");
            existingPost.category = category;
        }

        if (req.file) {
            if (isPulse) return fail(res, 400, "A pulse is text only");
            const result = await uploadToCloudinary(req.file.buffer);
            existingPost.imageUrl = result.secure_url;
        }

        await existingPost.save();
        await existingPost.populate("author", "username profileImage");

        res.status(200).json({
            success: true,
            message: "Post updated successfully",
            post: existingPost
        });
    } catch (error) {
        next(error);
    }
};
// Controller for deleting a post
export const deletePost = async (req, res, next) => {
    try {
        const existingPost = await Post.findById(req.params.id);

        if (!existingPost) {
            return fail(res, 404, "Post not found");
        }

        if (existingPost.author.toString() !== req.userId) {
            return fail(res, 403, "You are not authorized to delete this post");
        }

        await deletePostsAndRelated([existingPost._id]);

        res.status(200).json({
            success: true,
            message: "Post deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
// Controller for retrieving posts authored by the current user
export const getMyPosts = async (req, res, next) => {
    try {
        const posts = await Post.find({ author: req.userId })
            .populate("author", "username profileImage")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Your posts retrieved successfully",
            posts
        });
    } catch (error) {
        next(error);
    }
};

// Counts one read. The frontend calls it once per post per browser session.
export const viewPost = async (req, res, next) => {
    try {
        const post = await Post.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { new: true, timestamps: false }
        ).select("views");

        if (!post) {
            return fail(res, 404, "Post not found");
        }

        res.status(200).json({ success: true, views: post.views });
    } catch (error) {
        next(error);
    }
};
// Helper function to upload images to Cloudinary
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "blog_posts" },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        Readable.from(buffer).pipe(stream);
    });
};
// Controller for liking a post
export const likePost = async (req, res, next) => {
    try {
        let post = await Post.findOneAndUpdate(
            { _id: req.params.id, likedBy: { $ne: req.userId } },
            { $addToSet: { likedBy: req.userId }, $inc: { likesCount: 1 } },
            { new: true }
        );

        if (!post) {
            post = await Post.findById(req.params.id);
            if (!post) {
                return fail(res, 404, "Post not found");
            }

            return res.status(200).json({
                success: true,
                message: "Post already liked",
                post: { ...post.toObject(), isLikedByCurrentUser: true }
            });
        }

        res.status(200).json({
            success: true,
            message: "Post liked successfully",
            post: { ...post.toObject(), isLikedByCurrentUser: true }
        });
    } catch (error) {
        next(error);
    }
};
// Controller for unliking a post
export const unlikePost = async (req, res, next) => {
    try {
        let post = await Post.findOneAndUpdate(
            { _id: req.params.id, likedBy: req.userId },
            { $pull: { likedBy: req.userId }, $inc: { likesCount: -1 } },
            { new: true }
        );

        if (!post) {
            post = await Post.findById(req.params.id);
            if (!post) {
                return fail(res, 404, "Post not found");
            }

            return res.status(200).json({
                success: true,
                message: "Post was not liked",
                post: { ...post.toObject(), isLikedByCurrentUser: false }
            });
        }

        res.status(200).json({
            success: true,
            message: "Post unliked successfully",
            post: { ...post.toObject(), isLikedByCurrentUser: false }
        });
    } catch (error) {
        next(error);
    }
};
