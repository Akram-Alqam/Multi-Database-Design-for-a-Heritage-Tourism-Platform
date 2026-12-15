const { connectDB } = require("../config/db");

async function addVisitor(visitor) {
    const db = await connectDB();
    return db.collection("Visitors").insertOne(visitor);
}

async function getVisitors() {
    const db = await connectDB();
    return db.collection("Visitors").find({}).toArray();
}

async function getVisitorById(id) {
    const db = await connectDB();
    return db.collection("Visitors").findOne({ visitor_id: id });
}

async function updateVisitor(id, data) {
    const db = await connectDB();
    return db.collection("Visitors").updateOne(
        { visitor_id: id },
        { $set: data }
    );
}

async function deleteVisitor(id) {
    const db = await connectDB();
    return db.collection("Visitors").deleteOne({ visitor_id: id });
}

async function searchSitesByCategory(category) {
    const db = await connectDB();
    return db.collection("Sites").find({ category }).toArray();
}

async function updateBookingStatus(id, status) {
    const allowedStatuses = ["requested", "confirmed", "completed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid booking status");
    }

    const db = await connectDB();
    return db.collection("Bookings").updateOne(
        { booking_id: id },
        { $set: { status } }
    );
}

async function getGuideRatings() {
    const db = await connectDB();

    return db.collection("Reviews").aggregate([
        {
            $group: {
                _id: "$guide_id",
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 }
            }
        },
        { $sort: { averageRating: -1 } },
        {
            $lookup: {
                from: "Guides",
                localField: "_id",
                foreignField: "guide_id",
                as: "guide"
            }
        },
        { $unwind: "$guide" },
        {
            $project: {
                _id: 0,
                guideName: "$guide.name",
                averageRating: 1,
                totalReviews: 1
            }
        }
    ]).toArray();
}

async function getMostReviewedSites() {
    const db = await connectDB();

    return db.collection("Reviews").aggregate([
        {
            $group: {
                _id: "$site_id",
                totalReviews: { $sum: 1 },
                averageRating: { $avg: "$rating" }
            }
        },
        { $sort: { totalReviews: -1 } },
        { $limit: 5 },
        {
            $lookup: {
                from: "Sites",
                localField: "_id",
                foreignField: "site_id",
                as: "site"
            }
        },
        { $unwind: "$site" },
        {
            $project: {
                _id: 0,
                siteName: "$site.name",
                totalReviews: 1,
                averageRating: 1
            }
        }
    ]).toArray();
}

async function getBookingStatistics() {
    const db = await connectDB();

    return db.collection("Bookings").aggregate([
        {
            $group: {
                _id: "$status",
                totalBookings: { $sum: 1 }
            }
        },
        { $sort: { totalBookings: -1 } }
    ]).toArray();
}

async function getSiteRatings() {
    const db = await connectDB();

    return db.collection("Reviews").aggregate([
        {
            $group: {
                _id: "$site_id",
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 }
            }
        },
        {
            $lookup: {
                from: "Sites",
                localField: "_id",
                foreignField: "site_id",
                as: "site"
            }
        },
        { $unwind: "$site" },
        {
            $project: {
                _id: 0,
                siteName: "$site.name",
                averageRating: 1,
                totalReviews: 1
            }
        },
        { $sort: { averageRating: -1 } }
    ]).toArray();
}

async function getBookingLeadTimes() {
    const db = await connectDB();

    return db.collection("Bookings").aggregate([
        {
            $match: {
                status: { $in: ["confirmed", "completed"] }
            }
        },
        {
            $project: {
                booking_id: 1,
                visitor_id: 1,
                leadTimeDays: {
                    $dateDiff: {
                        startDate: "$booking_date",
                        endDate: "$visit_date",
                        unit: "day"
                    }
                }
            }
        }
    ]).toArray();
}

const ID_FIELDS = {
    Cities: 'city_id',
    Visitors: 'visitor_id',
    Guides: 'guide_id',
    Sites: 'site_id',
    Guesthouses: 'guesthouse_id',
    Bookings: 'booking_id',
    Reviews: 'review_id'
};

function idField(collection) {
    const field = ID_FIELDS[collection];

    if (!field) {
        throw new Error(`Unknown collection: ${collection}`);
    }

    return field;
}

async function getAll(collection) {
    const db = await connectDB();
    return db.collection(collection).find({}).toArray();
}

async function getById(collection, id) {
    const db = await connectDB();
    return db.collection(collection).findOne({ [idField(collection)]: id });
}

async function create(collection, document) {
    const db = await connectDB();
    const result = await db.collection(collection).insertOne(document);
    return { insertedId: result.insertedId };
}

async function update(collection, id, changes) {
    const db = await connectDB();

    const result = await db.collection(collection).updateOne(
        { [idField(collection)]: id },
        { $set: changes }
    );

    return {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount
    };
}

async function remove(collection, id) {
    const db = await connectDB();
    const result = await db.collection(collection).deleteOne({ [idField(collection)]: id });
    return { deletedCount: result.deletedCount };
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
    addVisitor,
    getVisitors,
    getVisitorById,
    updateVisitor,
    deleteVisitor,
    searchSitesByCategory,
    updateBookingStatus,
    getGuideRatings,
    getMostReviewedSites,
    getBookingStatistics,
    getSiteRatings,
    getBookingLeadTimes
};