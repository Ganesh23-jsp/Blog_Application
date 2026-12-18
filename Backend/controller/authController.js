import PasswordReset from "../models/PasswordReset.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import transporter from "../config/mailer.js";
import { clearLoginAttempts } from "../middleware/loginLimiter.js";

const RESERVED_USERNAMES = ["admin", "administrator", "root", "blogo", "support", "moderator"];
const adminEmail = () => (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
export const registerUser = async (req, res, next) => {
    try {
        const username = (req.body.username || "").trim();
        const email = (req.body.email || "").toLowerCase().trim();
        const password = req.body.password;

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        // Nobody can sign up as (or pretend to be) the admin.
        if (email === adminEmail() || RESERVED_USERNAMES.includes(username.toLowerCase())) {
            return res.status(409).json({
                success: false,
                message: "Username or email already exists"
            });
        }

        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Username or email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            role: "user"
        });

        res.status(201).json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
};

export const loginUser = async (req, res, next) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: "Username/email and password are required"
            });
        }

        const user = await User.findOne({
            $or: [
                { email: identifier.toLowerCase() },
                { username: identifier }
            ]
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid username/email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid username/email or password"
            });
        }

        if (user.isBlocked) {
            return res.status(403).json({
                success: false,
                message: "This account has been suspended"
            });
        }

        const token = jwt.sign(
            { userId: user._id, tv: user.tokenVersion || 0 },
            process.env.JWT_SECRET,
            // The admin session is shorter on purpose.
            { expiresIn: user.role === "admin" ? "12h" : "7d" }
        );

        clearLoginAttempts(req);
        User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => {});

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};



export const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        // Unknown email, or the admin account (its password is managed on the server).
        if (!user || user.role === "admin") {
            return res.status(200).json({
                success: true,
                message: "If the email is registered, an OTP will be sent"
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const otpHash = await bcrypt.hash(otp, 10);

        await PasswordReset.deleteMany({
            user: user._id
        });

        await PasswordReset.create({
            user: user._id,
            otpHash,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: "Blogo - Your password reset code",
                text: `Your Blogo password reset code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`
            });
        } catch (mailError) {
            // The exact reason goes to the server log (Render > Logs).
            console.error("[mail] Could not send the reset code:", mailError.message);
            await PasswordReset.deleteMany({ user: user._id });
            return res.status(502).json({
                success: false,
                message: "We couldn't send the email right now. Please try again in a few minutes."
            });
        }

        res.status(200).json({
            success: true,
            message: "If the email is registered, an OTP will be sent"
        });

    } catch (error) {
        next(error);
    }
};


export const verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        const passwordReset = await PasswordReset.findOne({
            user: user._id
        });

        if (!passwordReset || passwordReset.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        if (passwordReset.attempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        const isOTPValid = await bcrypt.compare(
            otp,
            passwordReset.otpHash
        );

        if (!isOTPValid) {
            passwordReset.attempts += 1;
            await passwordReset.save();

            return res.status(400).json({
                success: false,
                message: "Incorrect OTP"
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        passwordReset.resetTokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        passwordReset.resetTokenExpiresAt = new Date(
            Date.now() + 10 * 60 * 1000
        );

        passwordReset.otpHash = "";

        await passwordReset.save();

        res.status(200).json({
            success: true,
            message: "OTP verified successfully",
            resetToken
        });

    } catch (error) {
        next(error);
    }
};



export const resetPassword = async (req, res, next) => {
    try {
        const { resetToken, newPassword, confirmPassword } = req.body;

        if (!resetToken || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        const resetTokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        const passwordReset = await PasswordReset.findOne({
            resetTokenHash,
            resetTokenExpiresAt: { $gt: new Date() }
        });

        if (!passwordReset) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token"
            });
        }

        const user = await User.findById(passwordReset.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        // Sign out every other session after a reset.
        user.tokenVersion = (user.tokenVersion || 0) + 1;

        await user.save();

        await PasswordReset.deleteMany({
            user: user._id
        });

        res.status(200).json({
            success: true,
            message: "Password reset successfully"
        });

    } catch (error) {
        next(error);
    }
};
    