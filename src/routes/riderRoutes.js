const router = require("express").Router();
const { z } = require("zod");
const RiderLocation = require("../models/RiderLocation");
const auth = require("../middleware/auth");
const { AppError } = require("../utils/errors");

const schema = z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180)
});

router.post("/:id/location", auth("rider"), async (req, res) => {
    if (req.params.id !== req.user.id) {
        throw new AppError(403, "FORBIDDEN", "You can update only your own location");
    }
    const { lat, lng } = schema.parse(req.body);

    // one document per rider, overwritten on every ping
    await RiderLocation.updateOne(
        { riderId: req.user.id },
        { location: { type: "Point", coordinates: [lng, lat] }, lastSeen: new Date() },
        { upsert: true }
    );
    res.json({ ok: true });
});

module.exports = router;