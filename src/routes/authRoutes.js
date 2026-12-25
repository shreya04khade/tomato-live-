const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { AppError } = require("../utils/errors");

const email = z.string().trim().toLowerCase().pipe(z.email());

const registerSchema = z.object({
    name: z.string().trim().min(2),
    email,
    password: z.string().min(8).max(72),
    role: z.enum(["customer", "restaurant", "rider"])
});

const loginSchema = z.object({ email, password: z.string().min(1) });

const createToken = (user) =>
    jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
    const { password, ...data } = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ ...data, passwordHash });
    res.status(201).json({ id: user.id, role: user.role, token: createToken(user) });
});

router.post("/login", async (req, res) => {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email });

    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
        throw new AppError(401, "INVALID_LOGIN", "Wrong email or password");
    }
    res.json({ id: user.id, role: user.role, token: createToken(user) });
});

router.get("/me", auth(), (req, res) => res.json(req.user));

module.exports = router;