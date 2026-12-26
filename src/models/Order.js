const mongoose = require("mongoose");

const ref = { type: mongoose.Schema.Types.ObjectId, ref: "User" };
const point = { lat: Number, lng: Number };

const orderSchema = new mongoose.Schema(
    {
        customerId: { ...ref, required: true },
        restaurantId: { ...ref, required: true },
        riderId: { ...ref, default: null },
        items: [{ _id: false, name: String, qty: Number, price: Number }],
        total: { type: Number, required: true },
        status: {
            type: String,
            enum: ["PLACED", "ACCEPTED", "READY", "PICKED_UP", "DELIVERED", "CANCELLED"],
            default: "PLACED"
        },
        paid: { type: Boolean, default: false },
        pickup: point,
        drop: point,
        idempotencyKey: { type: String, required: true },
        requestHash: String
    },
    { timestamps: true }
);

// same customer + same key = only one order
orderSchema.index({ customerId: 1, idempotencyKey: 1 }, { unique: true });

orderSchema.set("toJSON", {
    transform: (doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.requestHash;
        delete ret.idempotencyKey;
        return ret;
    }
});

module.exports = mongoose.model("Order", orderSchema);