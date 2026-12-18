import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import SavedPost from "../models/SavedPost.js";

// Deleting posts must also delete their comments and bookmarks.
export const deletePostsAndRelated = async (postIds) => {
    if (!postIds.length) return;
    await Promise.all([
        Comment.deleteMany({ post: { $in: postIds } }),
        SavedPost.deleteMany({ post: { $in: postIds } })
    ]);
    await Post.deleteMany({ _id: { $in: postIds } });
};
