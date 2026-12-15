const express = require("express");
const router = express.Router();

const service = require("../services/tourismService");

router.get("/visitors", async (req, res, next) => {
    try {
        res.json(await service.getVisitors());
    } catch (error) {
        next(error);
    }
});

router.get("/visitors/:id", async (req, res, next) => {
    try {
        const visitor = await service.getVisitorById(req.params.id);

        if (!visitor) {
            return res.status(404).json({ message: "Visitor not found" });
        }

        res.json(visitor);
    } catch (error) {
        next(error);
    }
});

router.post("/visitors", async (req, res, next) => {
    try {
        const result = await service.addVisitor(req.body);
        res.status(201).json({
            message: "Visitor added successfully",
            insertedId: result.insertedId
        });
    } catch (error) {
        next(error);
    }
});

router.put("/visitors/:id", async (req, res, next) => {
    try {
        const result = await service.updateVisitor(req.params.id, req.body);
        res.json({
            message: "Visitor updated",
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        next(error);
    }
});

router.delete("/visitors/:id", async (req, res, next) => {
    try {
        const result = await service.deleteVisitor(req.params.id);
        res.json({
            message: "Visitor deleted",
            deletedCount: result.deletedCount
        });
    } catch (error) {
        next(error);
    }
});

router.get("/sites/category/:category", async (req, res, next) => {
    try {
        res.json(await service.searchSitesByCategory(req.params.category));
    } catch (error) {
        next(error);
    }
});

router.patch("/bookings/:id/status", async (req, res, next) => {
    try {
        const result = await service.updateBookingStatus(req.params.id, req.body.status);
        res.json({
            message: "Booking status updated",
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        next(error);
    }
});

router.get("/analytics/guide-ratings", async (req, res, next) => {
    try {
        res.json(await service.getGuideRatings());
    } catch (error) {
        next(error);
    }
});

router.get("/analytics/most-reviewed-sites", async (req, res, next) => {
    try {
        res.json(await service.getMostReviewedSites());
    } catch (error) {
        next(error);
    }
});

router.get("/analytics/booking-statistics", async (req, res, next) => {
    try {
        res.json(await service.getBookingStatistics());
    } catch (error) {
        next(error);
    }
});

router.get("/analytics/site-ratings", async (req, res, next) => {
    try {
        res.json(await service.getSiteRatings());
    } catch (error) {
        next(error);
    }
});

router.get("/analytics/booking-lead-times", async (req, res, next) => {
    try {
        res.json(await service.getBookingLeadTimes());
    } catch (error) {
        next(error);
    }
});

module.exports = router;