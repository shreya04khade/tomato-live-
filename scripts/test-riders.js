const base = process.argv[2] || "http://localhost:3000";

const post = async (path, body, token) => {
    const res = await fetch(base + "/api/" + path, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify(body)
    });
    return { code: res.status, data: await res.json() };
};

(async () => {
    const rider = (await post("auth/register", {
        name: "Test Rider", email: `rider${Date.now()}@example.com`, password: "Test12345", role: "rider"
    })).data;

    const path = `riders/${rider.id}/location`;
    console.log("location", (await post(path, { lat: 16.85, lng: 74.58 }, rider.token)).code);
    console.log("bad lat", (await post(path, { lat: 200, lng: 74.58 }, rider.token)).code);
    console.log("no token", (await post(path, { lat: 16.85, lng: 74.58 }, "")).code);
})();