// Middleware for logging incoming requests
const logger = (req, res, next) => {
    console.log(`${req.method} ${req.originalUrl} ${new Date().toISOString()}`);
    next();
};

export default logger;
