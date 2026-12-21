// Middleware to require admin access for certain routes
const requireAdmin = (req, res, next) => {
    if (req.userRole !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access only"
        });
    }
    next();
};
// Export the middleware function for use in other parts of the application
export default requireAdmin;
