const body = { name: "Test User", email: `test${Date.now()}@example.com`, password: "Test12345", role: "customer" };

const post = async (path, data) => {
    const res = await fetch("http://localhost:3000/api/auth/" + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    console.log(path, res.status);
};

(async () => {
    await post("register", body);
    await post("login", body);
    await post("login", { ...body, password: "wrong" });
})();