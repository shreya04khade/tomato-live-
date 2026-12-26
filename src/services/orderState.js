const rules = {
    PLACED: { ACCEPTED: ["restaurant"], CANCELLED: ["customer", "restaurant", "admin"] },
    ACCEPTED: { READY: ["restaurant"], CANCELLED: ["restaurant", "admin"] },
    READY: { PICKED_UP: ["rider"], CANCELLED: ["admin"] },
    PICKED_UP: { DELIVERED: ["rider"] },
    DELIVERED: {},
    CANCELLED: {}
};

module.exports = rules;