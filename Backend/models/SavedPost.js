import mongoose from "mongoose";
// Define the SavedPost schema
const savedPostSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        required: true
    }
}, {
    timestamps: true
});
// Create a unique index on the combination of user and post to prevent duplicates
savedPostSchema.index({ user: 1, post: 1 }, { unique: true });

const SavedPost = mongoose.model("SavedPost", savedPostSchema);

export default SavedPost;