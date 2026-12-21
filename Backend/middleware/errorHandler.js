const errorHandler = (err, req, res, next) => {
    // Log the error for debugging purposes
    let statusCode = err.statusCode || 500;

    if (err.name === "ValidationError") {
        statusCode = 400;
    }

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
};

export default errorHandler;