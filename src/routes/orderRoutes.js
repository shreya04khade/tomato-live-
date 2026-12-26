const router = require("express").Router();
const crypto = require("crypto");
const mongoose = require("mongoose");
const { z } = require("zod");
const Order = require("../models/Order");
const User = require("../models/User");
const auth = require("../middleware/auth");
const rules = require("../services/orderState");
const { AppError } = require("../utils/errors");

const point = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });

const createSchema = z.object({
    restaurantId: z.string().refine((v) => mongoose.isValidObjectId(v), "Invalid id"),
    items: z.array(z.object({
        name: z.string().min(1),
        qty: z.number().int().positive(),
        price: z.number().int().positive()
    })).min(1),
    pickup: point.optional(),
    drop: point.optional()
});

const statusSchema = z.object({
    status: z.enum(["ACCEPTED", "READY", "PICKED_UP", "DELIVERED", "CANCELLED"])
});

const findOrder = async (id, user) => {
    const order = mongoose.isValidObjectId(id) && (await Order.findById(id));
    if (!order) throw new AppError(404, "NOT_FOUND", "Order not found");

    const owner = { customer: order.customerId, restaurant: order.restaurantId, rider: order.riderId };
    if (user.role !== "admin" && String(owner[user.role]) !== user.id) {
        throw new AppError(403, "FORBIDDEN", "This is not your order");
    }
    return order;
};

router.post("/", auth("customer"), async (req, res) => {
    const key = req.get("Idempotency-Key");
    if (!key) throw new AppError(400, "KEY_REQUIRED", "Idempotency-Key header is required");

    const data = createSchema.parse(req.body);
    const requestHash = crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");

    if (!(await User.exists({ _id: data.restaurantId, role: "restaurant" }))) {
        throw new AppError(404, "NOT_FOUND", "Restaurant not found");
    }

    const total = data.items.reduce((sum, i) => sum + i.qty * i.price, 0);

    try {
        const order = await Order.create({
            ...data, total, requestHash, idempotencyKey: key, customerId: req.user.id
        });
        res.status(201).json(order);
    } catch (error) {
        if (error.code !== 11000) throw error;

        const old = await Order.findOne({ customerId: req.user.id, idempotencyKey: key });
        if (old.requestHash !== requestHash) {
            throw new AppError(409, "KEY_REUSED", "Same key used with different data");
        }
        res.status(200).json(old);
    }
});

router.get("/:id", auth(), async (req, res) => {
    res.json(await findOrder(req.params.id, req.user));
});

router.post("/:id/status", auth(), async (req, res) => {
    const { status } = statusSchema.parse(req.body);
    const order = await findOrder(req.params.id, req.user);
    const allowed = rules[order.status][status];

    if (!allowed) {
        throw new AppError(409, "ILLEGAL_TRANSITION", `Cannot change ${order.status} to ${status}`);
    }
    if (!allowed.includes(req.user.role)) {
        throw new AppError(403, "FORBIDDEN", "Your role cannot do this");
    }
    if (status === "ACCEPTED" && !order.paid) {
        throw new AppError(409, "PAYMENT_REQUIRED", "Order is not paid yet");
    }

    // update only if status did not change in the meantime
    const updated = await Order.findOneAndUpdate(
        { _id: order._id, status: order.status },
        { status },
        { returnDocument: "after" }
    );
    if (!updated) throw new AppError(409, "CONFLICT", "Order changed, try again");

    res.json(updated);
});

module.exports = router;