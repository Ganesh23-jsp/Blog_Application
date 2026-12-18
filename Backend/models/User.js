import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    profileImage: {
        type: String,
        default: ""
    },
    bio: {
        type: String,
        default: ""
    },
    
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    isBlocked: {
        type: Boolean,
        default: false
    },
    // Raising this number instantly invalidates every token issued before.
    tokenVersion: {
        type: Number,
        default: 0
    },
    lastLoginAt: {
        type: Date
    }
}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);

export default User;
