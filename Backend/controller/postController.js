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
        const posts = await Post.find().populate("author", "username profileImage").sort({ createdAt: -1 });   
        res.status(200).json({
            success: true,
            message: "Posts retrieved successfully",
            posts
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
        const post = await Post.findByIdAndUpdate(
            req.params.id,
            {
                $inc: { likesCount: 1 }
            },
            {
                new: true
            }
        );

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Post liked successfully",
            post
        });

    } catch (error) {
        next(error);
    }
};