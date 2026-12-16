
import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    content: {
        type: String,
        trim: true,
        default: ""
    },
    imageUrl: {
        type: String,
        default: ""
    },
    likesCount: {
        type: Number,
        default: 0,
        min: 0
    },
    likedBy: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],
        default: [],
        select: false
    }
}, {
    timestamps: true
});

postSchema.pre("validate", function () {
    if (!this.content && !this.imageUrl) {
        this.invalidate(
            "content",
            "A post must contain text or an image"
        );
    }
});

const Post = mongoose.model("Post", postSchema);

export default Post;
