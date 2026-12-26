const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    riderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    location: {
        type: { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], required: true } // [lng, lat]
    },
    lastSeen: { type: Date, required: true },
    activeOrders: { type: Number, default: 0 }
});

schema.index({ location: "2dsphere" }); // fast nearest-rider search

module.exports = mongoose.model("RiderLocation", schema);