// Authentication logic: register, login, Google login and password reset.
import { OAuth2Client } from "google-auth-library";
import PasswordReset from "../models/PasswordReset.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import transporter from "../config/mailer.js";
import { clearLoginAttempts } from "../middleware/loginLimiter.js";

// Names that ordinary users are not allowed to take.
const RESERVED_USERNAMES = ["admin", "administrator", "root", "blogo", "support", "moderator"];
// Admin email from .env, read when needed so it is always loaded.
const adminEmail = () => (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
// Checks that a Google token is genuine.
const googleClient = new OAuth2Client();

// Creates the app's own login token (JWT), shared by both login methods.
// "tv" (token version) lets the server cancel old tokens.
const createToken = (user) =>
    jwt.sign(
        { userId: user._id, tv: user.tokenVersion || 0 },
        process.env.JWT_SECRET,
        // The admin session is shorter on purpose.
        { expiresIn: user.role === "admin" ? "12h" : "7d" }
    );

// The user details that are safe to send to the frontend.
const publicUser = (user) => ({
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role
});

// Builds a free username from the person's Google name, e.g. "raviteja" or "raviteja-4f2a".
const makeUsername = async (name) => {
    const base = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20) || "user";
    let username = base;

    // Add a random ending while the name is reserved or already taken.
    while (RESERVED_USERNAMES.includes(username) || await User.exists({ username })) {
        username = `${base}-${crypto.randomBytes(2).toString("hex")}`;
    }
    return username;
};

// POST /api/auth/register - creates an account with username, email and password.
export const registerUser = async (req, res, next) => {
    try {
        const username = (req.body.username || "").trim();
        const email = (req.body.email || "").toLowerCase().trim();
        const password = req.body.password;

        // Every field must be filled in.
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

        // Email and username must both be unused.
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Username or email already exists"
            });
        }

        // Store only a hash of the password.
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

// POST /api/auth/login - signs in with username or email plus password.
export const loginUser = async (req, res, next) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: "Username/email and password are required"
            });
        }

        // "identifier" can be either the email or the username.
        const user = await User.findOne({
            $or: [
                { email: identifier.toLowerCase() },
                { username: identifier }
            ]
        });

        // A Google-only account has no password, so password login is refused.
        if (!user || !user.password) {
            return res.status(401).json({
                success: false,
                message: "Invalid username/email or password"
            });
        }

        // Compare the typed password with the stored hash.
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

        // Suspended accounts cannot sign in.
        if (user.isBlocked) {
            return res.status(403).json({
                success: false,
                message: "This account has been suspended"
            });
        }

        const token = createToken(user);

        // Success: reset the failed-attempt counter and record the login time.
        clearLoginAttempts(req);
        User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => {});

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: publicUser(user)
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/auth/google - signs in (or signs up) with a Google account.
// The frontend sends { credential }, the ID token given by Google's button.
export const googleLogin = async (req, res, next) => {
    try {
        const { credential } = req.body;
        const clientId = process.env.GOOGLE_CLIENT_ID;

        if (!clientId) {
            return res.status(503).json({
                success: false,
                message: "Google sign-in is not set up on the server"
            });
        }

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required"
            });
        }

        // Step 1: verify the token's signature, expiry, and that it was made for our app.
        let profile;
        try {
            const ticket = await googleClient.verifyIdToken({
                idToken: credential,
                audience: clientId
            });
            profile = ticket.getPayload();
        } catch (verifyError) {
            console.error("[google] Token rejected:", verifyError.message);
            return res.status(401).json({
                success: false,
                message: "Google sign-in failed. Please try again."
            });
        }

        const email = (profile.email || "").toLowerCase();

        if (!email || !profile.email_verified) {
            return res.status(401).json({
                success: false,
                message: "Your Google email is not verified"
            });
        }

        // The admin signs in only with the password set on the server.
        if (email === adminEmail()) {
            return res.status(403).json({
                success: false,
                message: "Please sign in with your password"
            });
        }

        // Step 2: find a returning Google user, or else an account with the same email.
        let user = await User.findOne({ googleId: profile.sub })
            || await User.findOne({ email });

        if (user?.isBlocked) {
            return res.status(403).json({
                success: false,
                message: "This account has been suspended"
            });
        }

        if (!user) {
            // Step 3a: first visit, so create a new account without a password.
            user = await User.create({
                username: await makeUsername(profile.name || email.split("@")[0]),
                email,
                googleId: profile.sub,
                profileImage: profile.picture || ""
            });
        } else if (!user.googleId) {
            // Step 3b: link Google to an existing password account.
            // Only for Gmail or Google Workspace, where Google controls the address.
            if (!email.endsWith("@gmail.com") && !profile.hd) {
                return res.status(409).json({
                    success: false,
                    message: "Please sign in with your password"
                });
            }

            // Registration does not verify emails, so someone else may have set this
            // password. Remove it and cancel old sessions. The real owner can set a
            // new one with "Forgot password".
            user.googleId = profile.sub;
            user.password = undefined;
            user.tokenVersion = (user.tokenVersion || 0) + 1;
            await user.save();
        } else if (user.googleId !== profile.sub) {
            // The email is already linked to a different Google account.
            return res.status(409).json({
                success: false,
                message: "This email is linked to another Google account"
            });
        }

        // Step 4: give the same kind of token as a normal login.
        const token = createToken(user);
        User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => {});

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: publicUser(user)
        });
    } catch (error) {
        next(error);
    }
};



// POST /api/auth/forgot-password - emails a 6-digit code (OTP).
// Google users can also use this to set a password.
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

        // Keep only a hash of the OTP; it expires in 5 minutes.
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


// POST /api/auth/verify-otp - checks the code and returns a short-lived reset token.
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

        // Stop people from guessing the code.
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

        // Correct code: issue a reset token valid for 10 minutes.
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



// POST /api/auth/reset-password - saves the new password.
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

        // Hash the received token and look for a matching, unexpired request.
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
    