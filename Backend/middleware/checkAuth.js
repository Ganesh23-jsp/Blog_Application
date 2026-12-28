import jwt from "jsonwebtoken";
import User from "../models/User.js";

const reject = (res, status, message) =>
    res.status(status).json({ success: false, message });


const checkAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return reject(res, 401, "Authentication token is required");
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.userId).select("role isBlocked tokenVersion");

        if (!user || (decoded.tv || 0) !== (user.tokenVersion || 0)) {
            return reject(res, 401, "Invalid or expired token");
        }

        if (user.isBlocked) {
            return reject(res, 403, "This account has been suspended");
        }

        req.userId = decoded.userId;
        req.userRole = user.role;
        next();
    } catch (error) {
        return reject(res, 401, "Invalid or expired token");
    }
};

export const optionalAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return next();
    }

    if (!authHeader.startsWith("Bearer ")) {
        return reject(res, 401, "Invalid authorization header");
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return reject(res, 401, "Invalid or expired token");
    }
};

export default checkAuth;
