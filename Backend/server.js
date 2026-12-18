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

// Render (and most hosts) sit behind a proxy; this makes req.ip the real visitor IP.
app.set("trust proxy", 1);

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/saved-posts", savedPostRoutes);
app.use("/api/admin", adminRoutes);
app.use(logger);

app.get("/about", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Blog API is running"
    });
});

// Open https://<your-backend>/api/health after deploying to see what is configured.
// It only shows true/false, never the secrets themselves.
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Blog API is running",
        config: {
            database: Boolean(process.env.MONGO_URI),
            jwtSecret: Boolean(process.env.JWT_SECRET),
            adminAccount: Boolean(process.env.ADMIN_EMAIL) && (process.env.ADMIN_PASSWORD || "").length >= 12,
            mail: mailConfigStatus()
        }
    });
});

app.use(errorHandler);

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
