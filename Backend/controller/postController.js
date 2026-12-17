import Post from "../models/Post.js";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";
export const createPost = async (req, res, next) => {
    try {
        const { content } = req.body;

        let imageUrl = "";

        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            imageUrl = result.secure_url;
        }

        const post = await Post.create({
            author: req.userId,
            content,
            imageUrl
            
        });

        res.status(201).json({
            success: true,
            message: "Post created successfully",
           
            post
        });
        console.log(req.file);
    } catch (error) {
        next(error);
    }
};

export const getPosts = async (req, res, next) => {
    try {
        const posts = await Post.find()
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

export const getPostById = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id).populate("author", "username profileImage");  
         if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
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

export const updatePost = async (req, res, next) => {
    try {
        const existingPost = await Post.findById(req.params.id);

        if (!existingPost) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (existingPost.author.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this post"
            });
        }

        if (req.body.content !== undefined) {
            existingPost.content = req.body.content;
        }

        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            existingPost.imageUrl = result.secure_url;
        }

        await existingPost.save();

        await existingPost.populate("author", "username profileImage");
        console.log(req.file);
        res.status(200).json({
            success: true,
            message: "Post updated successfully",
            post: existingPost
        });

    } catch (error) {
        next(error);
    }
};
export const deletePost = async (req, res, next) => {
    try {
        const existingPost = await Post.findById(req.params.id);

        if (!existingPost) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (existingPost.author.toString() !== req.userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this post"
            });
        }

        await Post.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Post deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

export const getMyPosts = async (req, res, next) => {
    try {
        const posts = await Post.find({
            author: req.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Your posts retrieved successfully",
            posts
        });

    } catch (error) {
        next(error);
    }
};  


const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "blog_posts"
            },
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


export const likePost = async (req, res, next) => {
    try {
        let post = await Post.findOneAndUpdate(
            {
                _id: req.params.id,
                likedBy: { $ne: req.userId }
            },
            {
                $addToSet: { likedBy: req.userId },
                $inc: { likesCount: 1 }
            },
            { new: true }
        );

        if (!post) {
            post = await Post.findById(req.params.id);
            if (!post) {
                return res.status(404).json({
                    success: false,
                    message: "Post not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Post already liked",
                post: {
                    ...post.toObject(),
                    isLikedByCurrentUser: true
                }
            });
        }

        res.status(200).json({
            success: true,
            message: "Post liked successfully",
            post: {
                ...post.toObject(),
                isLikedByCurrentUser: true
            }
        });

    } catch (error) {
        next(error);
    }
};

export const unlikePost = async (req, res, next) => {
    try {
        let post = await Post.findOneAndUpdate(
            {
                _id: req.params.id,
                likedBy: req.userId
            },
            {
                $pull: { likedBy: req.userId },
                $inc: { likesCount: -1 }
            },
            { new: true }
        );

        if (!post) {
            post = await Post.findById(req.params.id);
            if (!post) {
                return res.status(404).json({
                    success: false,
                    message: "Post not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Post was not liked",
                post: {
                    ...post.toObject(),
                    isLikedByCurrentUser: false
                }
            });
        }

        res.status(200).json({
            success: true,
            message: "Post unliked successfully",
            post: {
                ...post.toObject(),
                isLikedByCurrentUser: false
            }
        });

    } catch (error) {
        next(error);
    }
};
