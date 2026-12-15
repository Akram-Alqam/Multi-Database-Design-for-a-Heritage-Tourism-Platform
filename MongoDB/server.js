const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB, closeDB } = require("./config/db");
const service = require("./services/tourismService");

const app = express();

app.use(cors());
app.use(express.json());

const handle = fn => async (req, res) => {
    try {
        const data = await fn(req);

        if (data === null) {
            return res.status(404).json({ success: false, message: "Record not found" });
        }

        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

app.get("/", (req, res) => {
    res.json({ success: true, message: "Heritage Tourism API is running" });
});

app.get("/api/analytics/bookings", handle(() => service.getBookingStatistics()));
app.get("/api/analytics/site-ratings", handle(() => service.getSiteRatings()));

app.get("/api/:collection", handle(req => service.getAll(req.params.collection)));

app.get("/api/:collection/:id", handle(req => service.getById(req.params.collection, req.params.id)));

app.post("/api/:collection", handle(req => service.create(req.params.collection, req.body)));

app.put("/api/:collection/:id", handle(async req => {
    const result = await service.update(req.params.collection, req.params.id, req.body);
    return result.matchedCount ? result : null;
}));

app.delete("/api/:collection/:id", handle(async req => {
    const result = await service.remove(req.params.collection, req.params.id);
    return result.deletedCount ? result : null;
}));

const PORT = process.env.PORT || 3000;

connectDB()
    .then(() => app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)))
    .catch(async error => {
        console.error("Server failed to start:", error.message);
        await closeDB().catch(() => {});
        process.exitCode = 1;
    });