const jwt = require("jsonwebtoken");
const { AppError } = require("../utils/errors");

const auth = (...roles) => (req, res, next) => {
    const token = (req.headers.authorization || "").replace("Bearer ", "");

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        throw new AppError(401, "UNAUTHORIZED", "Valid token required");
    }

    if (roles.length && !roles.includes(req.user.role)) {
        throw new AppError(403, "FORBIDDEN", "You are not allowed to do this");
    }
    next();
};

module.exports = auth;