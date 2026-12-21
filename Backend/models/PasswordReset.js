
import mongoose from "mongoose";
// Define the PasswordReset schema
const passwordResetSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    otpHash: {
    type: String,
    default: ""
},
    expiresAt: {
        type: Date,
        required: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    resetTokenHash: {
        type: String,
        default: ""
    },
    resetTokenExpiresAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});
// Create the PasswordReset model
const PasswordReset = mongoose.model("PasswordReset", passwordResetSchema);

export default PasswordReset;
