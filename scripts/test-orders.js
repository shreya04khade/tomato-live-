const call = async (path, body, headers = {}) => {
    (process.argv[2] || "http://localhost:3000") + "/api/" + path, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body)
    };
    return { code: res.status, data: await res.json() };
};

const user = async (role) =>
    (await call("auth/register", {
        name: "Test " + role, email: `${role}${Date.now()}@example.com`, password: "Test12345", role
    })).data;

(async () => {
    const customer = await user("customer");
    const restaurant = await user("restaurant");

    const order = { restaurantId: restaurant.id, items: [{ name: "Pizza", qty: 2, price: 200 }] };
    const headers = { Authorization: "Bearer " + customer.token, "Idempotency-Key": "key-" + Date.now() };

    const first = await call("orders", order, headers);
    const second = await call("orders", order, headers);
    console.log("create", first.code, "total", first.data.total);
    console.log("repeat", second.code, "same order:", first.data.id === second.data.id);

    const path = `orders/${first.data.id}/status`;
    const auth = { Authorization: "Bearer " + restaurant.token };
    console.log("skip to READY", (await call(path, { status: "READY" }, auth)).code);
    console.log("accept unpaid", (await call(path, { status: "ACCEPTED" }, auth)).code);
})();