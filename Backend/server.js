// Entry point: sets up Express, connects the routes and starts the server.
import express from "express";
import cors from "cors";
import "dotenv/config";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import savedPostRoutes from "./routes/savedPostRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import ensureAdmin from "./utils/ensureAdmin.js";
import { mailConfigStatus } from "./config/mailer.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Behind a host proxy (like Render), this gives the visitor's real IP.
app.set("trust proxy", 1);

// Allow the frontend to call the API, and read JSON request bodies.
app.use(cors());
app.use(express.json());

// Each group of URLs has its own route file.
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/saved-posts", savedPostRoutes);
app.use("/api/admin", adminRoutes);
app.use(logger);

// Simple check that the server is up.
app.get("/about", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Blog API is running"
    });
});


// Shows which settings are present (true/false only, never the values).
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Blog API is running",
        config: {
            database: Boolean(process.env.MONGO_URI),
            jwtSecret: Boolean(process.env.JWT_SECRET),
            adminAccount: Boolean(process.env.ADMIN_EMAIL) && (process.env.ADMIN_PASSWORD || "").length >= 12,
            googleLogin: Boolean(process.env.GOOGLE_CLIENT_ID),
            mail: mailConfigStatus()
        }
    });
});

// Catches errors passed on by next(error).
app.use(errorHandler);

// Connect to the database first, prepare the admin, then accept requests.
connectDB().then(async () => {
    try {
        await ensureAdmin();
    } catch (error) {
        console.error("[admin] Could not prepare the admin account:", error.message);
    }

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
