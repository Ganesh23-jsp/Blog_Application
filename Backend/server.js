import express from "express";
import cors from "cors";
import "dotenv/config";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import connectDB from "./config/db.js";
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
 app.use(logger);  
  
app.get("/about", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Blog API is running"
    });
});

app.use(errorHandler);
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});