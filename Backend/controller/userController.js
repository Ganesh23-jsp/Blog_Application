// Logged-in user actions: view profile, edit profile, change password.
import User from "../models/User.js";
import bcrypt from "bcryptjs";

// Returns the current user, without the password hash.
export const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        next(error);
    }
};

// Updates username and bio.
export const updateProfile = async (req, res, next) => {
    try {
        const username = typeof req.body.username === "string" ? req.body.username.trim() : undefined;
        const { bio } = req.body;

        // A new username must be non-empty, unused and not reserved.
        if (username !== undefined) {
            if (!username) {
                return res.status(400).json({ success: false, message: "Username can't be empty" });
            }
            const reserved = ["admin", "administrator", "root", "blogo", "support", "moderator"];
            const taken = await User.exists({ username, _id: { $ne: req.userId } });
            if (taken || reserved.includes(username.toLowerCase())) {
                return res.status(409).json({ success: false, message: "That username is already taken" });
            }
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            {
                username,
                bio
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        next(error);
    }
};

// Changes the password after checking the current one.
export const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if(!currentPassword || !newPassword || !confirmPassword)  {
            return res.status(400).json({
                success: false,
                message: "All password fields are required",
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match"   
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters long"
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Google-only accounts have no current password to check.
        if (!user.password) {
            return res.status(400).json({
                success: false,
                message: "You sign in with Google. Use Forgot password to set a password."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        // Save the hash of the new password.
        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        next(error);
    }
};