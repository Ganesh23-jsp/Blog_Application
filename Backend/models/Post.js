import mongoose from "mongoose";
import { CATEGORIES, DEFAULT_CATEGORY, PULSE_MAX, charCount } from "../config/postRules.js";
// Define the Post schema
const postSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
   
    type: {
        type: String,
        enum: ["article", "pulse"],
        default: "article",
        index: true
    },
    title: {
        type: String,
        trim: true,
        maxlength: 150,
        default: ""
    },
    content: {
        type: String,
        trim: true,
        default: ""
    },
    category: {
        type: String,
        enum: CATEGORIES,
        default: DEFAULT_CATEGORY
    },
    imageUrl: {
        type: String,
        default: ""
    },
    views: {
        type: Number,
        default: 0,
        min: 0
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
// Validation logic for posts
postSchema.pre("validate", function () {
    if (this.type === "pulse") {
        if (!this.content) {
            this.invalidate("content", "A pulse needs some text");
        } else if (charCount(this.content) > PULSE_MAX) {
            this.invalidate("content", `A pulse can have at most ${PULSE_MAX} characters`);
        }
        if (this.imageUrl) {
            this.invalidate("imageUrl", "A pulse is text only");
        }
        return;
    }

    if (!this.content && !this.imageUrl) {
        this.invalidate("content", "A post must contain text or an image");
    }
});
// Create the Post model
const Post = mongoose.model("Post", postSchema);

export default Post;
