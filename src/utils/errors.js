class AppError extends Error {
    constructor(status, code, message) {
        super(message);
        this.status = status;
        this.code = code;
    }
}

const errorHandler = (err, req, res, next) => {
    let status = err.status || 500;
    let code = err.code || "SERVER_ERROR";
    let message = err.message;
    let details;

    if (err.name === "ZodError") {
        status = 400;
        code = "VALIDATION_ERROR";
        message = "Invalid input";
        details = err.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
    } else if (err.code === 11000) {
        status = 409;
        code = "DUPLICATE";
        message = "Record already exists";
    } else if (err.type === "entity.parse.failed") {
        code = "INVALID_JSON";
    } else if (status === 500) {
        console.error(err);
        code = "SERVER_ERROR";
        message = "Something went wrong";
    }

    res.status(status).json({ error: { code, message, details } });
};

module.exports = { AppError, errorHandler };