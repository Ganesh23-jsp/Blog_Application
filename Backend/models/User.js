import mongoose from "mongoose";

// Shape of one user document in MongoDB.
const userSchema = new mongoose.Schema({
    // Public display name.
    username: {
        type: String,
        required: true,
        trim: true
    },
    // Stored in lowercase; no two accounts can share an email.
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    // bcrypt hash, never the plain password.
    // Not required for accounts that have a googleId (they sign in with Google).
    password: {
        type: String,
        required: function () {
            return !this.googleId;
        }
    },
    // Google's permanent ID for this person (the "sub" value in Google's token).
    // "sparse" lets many users have no googleId without breaking "unique".
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    // Picture URL and short "about me" text.
    profileImage: {
        type: String,
        default: ""
    },
    bio: {
        type: String,
        default: ""
    },
    
    // Decides whether the user can use admin routes.
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    // true means the account is suspended.
    isBlocked: {
        type: Boolean,
        default: false
    },
    // Raising this number instantly invalidates every token issued before.
    tokenVersion: {
        type: Number,
        default: 0
    },
    // Time of the most recent sign-in.
    lastLoginAt: {
        type: Date
    }
}, {
    // Adds createdAt and updatedAt automatically.
    timestamps: true
});

const User = mongoose.model("User", userSchema);

export default User;
