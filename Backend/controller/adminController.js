import mongoose from "mongoose";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import SavedPost from "../models/SavedPost.js";
import PasswordReset from "../models/PasswordReset.js";
import { deletePostsAndRelated } from "../utils/cascade.js";

const DAY = 24 * 60 * 60 * 1000;
// Helper functions
const fail = (res, status, message) => res.status(status).json({ success: false, message });
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const validId = (id) => mongoose.isValidObjectId(id);
// Pagination helper: returns { page, limit, skip } based on query params.
const paging = (req, fallback = 10) => {
    const page = clamp(parseInt(req.query.page, 10) || 1, 1, 100000);
    const limit = clamp(parseInt(req.query.limit, 10) || fallback, 1, 50);
    return { page, limit, skip: (page - 1) * limit };
};
// Returns a string like "2026-12-18" for the given date (UTC).
const dayKey = (date) => date.toISOString().slice(0, 10);

// ["2026-12-01", ..., "2026-12-18"] ending today (UTC)
export const lastDays = (n) => {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return Array.from({ length: n }, (_, i) => dayKey(new Date(today.getTime() - (n - 1 - i) * DAY)));
};

const perDay = (field = "createdAt") => ({ $dateToString: { format: "%Y-%m-%d", date: `$${field}` } });
const typeOf = { $ifNull: ["$type", "article"] };

/* ---------------------------------------------------------------- overview */
export const getOverview = async (req, res, next) => {
    try {
        const weekAgo = new Date(Date.now() - 7 * DAY);

        const [
            users, blockedUsers, comments, saves,
            newUsers, newPosts, newComments, newSaves,
            postTotals, byType
        ] = await Promise.all([
            User.countDocuments({ role: { $ne: "admin" } }),
            User.countDocuments({ isBlocked: true }),
            Comment.countDocuments(),
            SavedPost.countDocuments(),
            User.countDocuments({ role: { $ne: "admin" }, createdAt: { $gte: weekAgo } }),
            Post.countDocuments({ createdAt: { $gte: weekAgo } }),
            Comment.countDocuments({ createdAt: { $gte: weekAgo } }),
            SavedPost.countDocuments({ createdAt: { $gte: weekAgo } }),
            Post.aggregate([{
                $group: {
                    _id: null,
                    views: { $sum: { $ifNull: ["$views", 0] } },
                    likes: { $sum: "$likesCount" }
                }
            }]),
            Post.aggregate([{ $group: { _id: typeOf, count: { $sum: 1 } } }])
        ]);
// Create a map of post types to their counts for easy access.
        const counts = Object.fromEntries(byType.map((row) => [row._id, row.count]));
        const articles = counts.article || 0;
        const pulses = counts.pulse || 0;
        const views = postTotals[0]?.views || 0;
        const likes = postTotals[0]?.likes || 0;

        res.status(200).json({
            success: true,
            totals: {
                users,
                blockedUsers,
                articles,
                pulses,
                posts: articles + pulses,
                views,
                likes,
                comments,
                saves,
                engagementRate: views ? Number(((likes + comments + saves) / views).toFixed(3)) : 0
            },
            last7Days: {
                users: newUsers,
                posts: newPosts,
                comments: newComments,
                saves: newSaves
            }
        });
    } catch (error) {
        next(error);
    }
};

/* --------------------------------------------------------------- analytics */
export const getAnalytics = async (req, res, next) => {
    try {
        const days = clamp(parseInt(req.query.days, 10) || 30, 7, 90);
        const sortBy = ["views", "likesCount", "commentsCount", "savesCount"].includes(req.query.sortBy)
            ? req.query.sortBy
            : "views";

        const from = new Date();
        from.setUTCHours(0, 0, 0, 0);
        from.setTime(from.getTime() - (days - 1) * DAY);

        const [published, signedUp, commented, categories, topArticles, topAuthors] = await Promise.all([
            Post.aggregate([
                { $match: { createdAt: { $gte: from } } },
                { $group: { _id: { day: perDay(), type: typeOf }, count: { $sum: 1 } } }
            ]),
            User.aggregate([
                { $match: { role: { $ne: "admin" }, createdAt: { $gte: from } } },
                { $group: { _id: perDay(), count: { $sum: 1 } } }
            ]),
            Comment.aggregate([
                { $match: { createdAt: { $gte: from } } },
                { $group: { _id: perDay(), count: { $sum: 1 } } }
            ]),
            Post.aggregate([
                {
                    $group: {
                        _id: { $ifNull: ["$category", "Life & culture"] },
                        count: { $sum: 1 },
                        likes: { $sum: "$likesCount" },
                        views: { $sum: { $ifNull: ["$views", 0] } }
                    }
                },
                { $sort: { count: -1 } }
            ]),
            Post.aggregate([
                { $match: { type: { $ne: "pulse" } } },
                { $lookup: { from: Comment.collection.name, localField: "_id", foreignField: "post", as: "c" } },
                { $lookup: { from: SavedPost.collection.name, localField: "_id", foreignField: "post", as: "s" } },
                { $lookup: { from: User.collection.name, localField: "author", foreignField: "_id", as: "a" } },
                {
                    $addFields: {
                        commentsCount: { $size: "$c" },
                        savesCount: { $size: "$s" },
                        views: { $ifNull: ["$views", 0] },
                        authorName: { $ifNull: [{ $arrayElemAt: ["$a.username", 0] }, "deleted user"] }
                    }
                },
                { $sort: { [sortBy]: -1, createdAt: -1 } },
                { $limit: 10 },
                {
                    $project: {
                        title: 1,
                        preview: { $substrCP: [{ $ifNull: ["$content", ""] }, 0, 120] },
                        category: 1,
                        authorName: 1,
                        views: 1,
                        likesCount: 1,
                        commentsCount: 1,
                        savesCount: 1,
                        createdAt: 1
                    }
                }
            ]),
            Post.aggregate([
                {
                    $group: {
                        _id: "$author",
                        posts: { $sum: 1 },
                        likes: { $sum: "$likesCount" },
                        views: { $sum: { $ifNull: ["$views", 0] } }
                    }
                },
                { $sort: { likes: -1, views: -1, posts: -1 } },
                { $limit: 5 },
                { $lookup: { from: User.collection.name, localField: "_id", foreignField: "_id", as: "u" } },
                { $project: { username: { $arrayElemAt: ["$u.username", 0] }, posts: 1, likes: 1, views: 1 } }
            ])
        ]);
// Create a map of dates to their index in the series for easy access.
        const series = lastDays(days).map((date) => ({ date, articles: 0, pulses: 0, users: 0, comments: 0 }));
        const index = new Map(series.map((row, i) => [row.date, i]));

        for (const row of published) {
            const i = index.get(row._id.day);
            if (i !== undefined) series[i][row._id.type === "pulse" ? "pulses" : "articles"] += row.count;
        }
        for (const row of signedUp) {
            const i = index.get(row._id);
            if (i !== undefined) series[i].users += row.count;
        }
        for (const row of commented) {
            const i = index.get(row._id);
            if (i !== undefined) series[i].comments += row.count;
        }

        const withRate = topArticles.map((post) => ({
            ...post,
            engagementRate: post.views
                ? Number(((post.likesCount + post.commentsCount + post.savesCount) / post.views).toFixed(3))
                : 0
        }));

        res.status(200).json({
            success: true,
            days,
            sortBy,
            series,
            categories: categories.map((c) => ({ name: c._id, count: c.count, likes: c.likes, views: c.views })),
            topArticles: withRate,
            topAuthors: topAuthors.map((a) => ({ id: a._id, username: a.username || "deleted user", posts: a.posts, likes: a.likes, views: a.views }))
        });
    } catch (error) {
        next(error);
    }
};

// users 
export const listUsers = async (req, res, next) => {
    try {
        const { page, limit, skip } = paging(req);
        const filter = { role: { $ne: "admin" } };

        const search = (req.query.search || "").toString().trim();
        if (search) {
            const rx = new RegExp(escapeRegex(search), "i");
            filter.$or = [{ username: rx }, { email: rx }];
        }
        if (req.query.status === "blocked") filter.isBlocked = true;

        const [users, total] = await Promise.all([
            User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
            User.countDocuments(filter)
        ]);

        const ids = users.map((u) => u._id);
        const counts = await Post.aggregate([
            { $match: { author: { $in: ids } } },
            { $group: { _id: "$author", count: { $sum: 1 } } }
        ]);
        const postCount = new Map(counts.map((c) => [c._id.toString(), c.count]));

        res.status(200).json({
            success: true,
            page,
            pages: Math.max(1, Math.ceil(total / limit)),
            total,
            users: users.map((u) => ({
                _id: u._id,
                username: u.username,
                email: u.email,
                isBlocked: Boolean(u.isBlocked),
                createdAt: u.createdAt,
                lastLoginAt: u.lastLoginAt || null,
                postCount: postCount.get(u._id.toString()) || 0
            }))
        });
    } catch (error) {
        next(error);
    }
};

export const setUserBlocked = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!validId(id)) return fail(res, 400, "Invalid user id");
        if (typeof req.body.blocked !== "boolean") return fail(res, 400, "blocked must be true or false");

        const user = await User.findById(id);
        if (!user) return fail(res, 404, "User not found");
        if (user.role === "admin") return fail(res, 403, "The admin account can't be blocked");

        user.isBlocked = req.body.blocked;
        if (user.isBlocked) user.tokenVersion = (user.tokenVersion || 0) + 1; // sign them out now
        await user.save();

        res.status(200).json({
            success: true,
            message: user.isBlocked ? "User blocked" : "User unblocked",
            user: { _id: user._id, isBlocked: user.isBlocked }
        });
    } catch (error) {
        next(error);
    }
};
//delete user and all their content
export const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!validId(id)) return fail(res, 400, "Invalid user id");

        const user = await User.findById(id);
        if (!user) return fail(res, 404, "User not found");
        if (user.role === "admin") return fail(res, 403, "The admin account can't be deleted");

        const posts = await Post.find({ author: user._id }).select("_id");
        await deletePostsAndRelated(posts.map((p) => p._id));

        await Promise.all([
            Comment.deleteMany({ author: user._id }),
            SavedPost.deleteMany({ user: user._id }),
            PasswordReset.deleteMany({ user: user._id }),
            // take back the likes this person gave
            Post.updateMany({ likedBy: user._id }, { $pull: { likedBy: user._id }, $inc: { likesCount: -1 } })
        ]);
        await User.deleteOne({ _id: user._id });

        res.status(200).json({ success: true, message: "User and their content deleted" });
    } catch (error) {
        next(error);
    }
};

/* ------------------------------------------------------------------- posts */
export const listPosts = async (req, res, next) => {
    try {
        const { page, limit, skip } = paging(req);
        const filter = {};

        if (req.query.type === "pulse") filter.type = "pulse";
        if (req.query.type === "article") filter.type = { $ne: "pulse" };

        const search = (req.query.search || "").toString().trim();
        if (search) {
            const rx = new RegExp(escapeRegex(search), "i");
            filter.$or = [{ title: rx }, { content: rx }];
        }

        const [posts, total] = await Promise.all([
            Post.find(filter).populate("author", "username").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
            Post.countDocuments(filter)
        ]);

        const ids = posts.map((p) => p._id);
        const [commentCounts, saveCounts] = await Promise.all([
            Comment.aggregate([{ $match: { post: { $in: ids } } }, { $group: { _id: "$post", count: { $sum: 1 } } }]),
            SavedPost.aggregate([{ $match: { post: { $in: ids } } }, { $group: { _id: "$post", count: { $sum: 1 } } }])
        ]);
        const comments = new Map(commentCounts.map((c) => [c._id.toString(), c.count]));
        const saves = new Map(saveCounts.map((c) => [c._id.toString(), c.count]));

        res.status(200).json({
            success: true,
            page,
            pages: Math.max(1, Math.ceil(total / limit)),
            total,
            posts: posts.map((p) => ({
                _id: p._id,
                type: p.type || "article",
                title: p.title || "",
                preview: (p.content || "").slice(0, 120),
                category: p.category || "Life & culture",
                author: p.author ? { _id: p.author._id, username: p.author.username } : null,
                views: p.views || 0,
                likesCount: p.likesCount || 0,
                commentsCount: comments.get(p._id.toString()) || 0,
                savesCount: saves.get(p._id.toString()) || 0,
                createdAt: p.createdAt
            }))
        });
    } catch (error) {
        next(error);
    }
};

export const adminDeletePost = async (req, res, next) => {
    try {
        if (!validId(req.params.id)) return fail(res, 400, "Invalid post id");
        const post = await Post.findById(req.params.id).select("_id");
        if (!post) return fail(res, 404, "Post not found");

        await deletePostsAndRelated([post._id]);
        res.status(200).json({ success: true, message: "Post deleted" });
    } catch (error) {
        next(error);
    }
};

/* ---------------------------------------------------------------- comments */
export const listComments = async (req, res, next) => {
    try {
        const { page, limit, skip } = paging(req);

        const [comments, total] = await Promise.all([
            Comment.find()
                .populate("author", "username")
                .populate("post", "title content type")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Comment.countDocuments()
        ]);

        res.status(200).json({
            success: true,
            page,
            pages: Math.max(1, Math.ceil(total / limit)),
            total,
            comments: comments.map((c) => ({
                _id: c._id,
                text: c.text,
                createdAt: c.createdAt,
                author: c.author ? c.author.username : "deleted user",
                postTitle: c.post ? (c.post.title || (c.post.content || "").slice(0, 60)) : "deleted post"
            }))
        });
    } catch (error) {
        next(error);
    }
};

export const adminDeleteComment = async (req, res, next) => {
    try {
        if (!validId(req.params.id)) return fail(res, 400, "Invalid comment id");
        const comment = await Comment.findByIdAndDelete(req.params.id);
        if (!comment) return fail(res, 404, "Comment not found");
        res.status(200).json({ success: true, message: "Comment deleted" });
    } catch (error) {
        next(error);
    }
};
