// cassandra/src/ratings.js
// التحليلان الناقصان: متوسط التقييم (موقع/مرشد) + المدة بين الحجز والزيارة

const client = require('../config/cassandra');

// ---------------------------------------------------------------
// التقييمات
// ---------------------------------------------------------------

// تسجيل مراجعة: بتزيد عدّادين — الموقع والمرشد
// counter بيخلي الزيادة ذرّية، فما بصير تضارب لو وصلوا تقييمين بنفس اللحظة
async function recordReview(review) {
    const statements = [];

    if (review.site_id) {
        statements.push({
            query: `UPDATE heritage_tourism.rating_summary_by_entity
                    SET rating_sum = rating_sum + ?, rating_count = rating_count + 1
                    WHERE entity_type = ? AND entity_id = ?`,
            params: [review.rating, 'site', review.site_id]
        });
    }

    if (review.guide_id) {
        statements.push({
            query: `UPDATE heritage_tourism.rating_summary_by_entity
                    SET rating_sum = rating_sum + ?, rating_count = rating_count + 1
                    WHERE entity_type = ? AND entity_id = ?`,
            params: [review.rating, 'guide', review.guide_id]
        });
    }

    if (statements.length === 0) {
        return { success: true, recorded: false, message: 'Review has no site or guide' };
    }

    await client.batch(statements, { prepare: true, counter: true });

    return { success: true, recorded: true, review_id: review.review_id };
}

// متوسط تقييم كيان واحد
async function getRating(entityType, entityId) {
    const result = await client.execute(
        `SELECT rating_sum, rating_count FROM heritage_tourism.rating_summary_by_entity
         WHERE entity_type = ? AND entity_id = ?`,
        [entityType, entityId],
        { prepare: true }
    );

    if (result.rowLength === 0) {
        return { entity_type: entityType, entity_id: entityId, average: null, total_reviews: 0 };
    }

    const sum   = Number(result.rows[0].rating_sum);
    const count = Number(result.rows[0].rating_count);

    return {
        entity_type: entityType,
        entity_id: entityId,
        average: count > 0 ? Number((sum / count).toFixed(2)) : null,
        total_reviews: count
    };
}

// كل التقييمات من نوع واحد، مرتبة تنازلياً
// الترتيب بالتطبيق لأن Cassandra ما بترتّب حسب عمود محسوب
async function getRatingsByType(entityType) {
    const result = await client.execute(
        `SELECT entity_id, rating_sum, rating_count FROM heritage_tourism.rating_summary_by_entity
         WHERE entity_type = ?`,
        [entityType],
        { prepare: true }
    );

    return result.rows
        .map(row => {
            const sum   = Number(row.rating_sum);
            const count = Number(row.rating_count);
            return {
                entity_id: row.entity_id,
                average: count > 0 ? Number((sum / count).toFixed(2)) : null,
                total_reviews: count
            };
        })
        .sort((a, b) => b.average - a.average);
}

// ---------------------------------------------------------------
// المدة بين الحجز والزيارة
// ---------------------------------------------------------------

function monthKey(date) {
    return date.toISOString().slice(0, 7);          // 2026-12
}

function daysBetween(from, to) {
    return Math.round((to - from) / 86400000);
}

async function recordBookingLeadTime(booking) {
    if (booking.booking_type !== 'tour' || !booking.site_id) {
        return { success: true, recorded: false, message: 'Not a site booking' };
    }

    const days = daysBetween(booking.booking_date, booking.visit_date);

    await client.execute(
        `INSERT INTO heritage_tourism.lead_time_by_site_month
         (site_id, booking_month, booking_id, visitor_id, lead_time_days)
         VALUES (?, ?, ?, ?, ?)`,
        [booking.site_id, monthKey(booking.booking_date),
         booking.booking_id, booking.visitor_id, days],
        { prepare: true }
    );

    return { success: true, recorded: true, booking_id: booking.booking_id, lead_time_days: days };
}

// متوسط المدة لموقع في شهر معيّن
async function getLeadTime(siteId, bookingMonth) {
    const result = await client.execute(
        `SELECT booking_id, lead_time_days FROM heritage_tourism.lead_time_by_site_month
         WHERE site_id = ? AND booking_month = ?`,
        [siteId, bookingMonth],
        { prepare: true }
    );

    if (result.rowLength === 0) {
        return { site_id: siteId, booking_month: bookingMonth, average_days: null, bookings: 0 };
    }

    const values = result.rows.map(row => row.lead_time_days);
    const sum = values.reduce((total, value) => total + value, 0);

    return {
        site_id: siteId,
        booking_month: bookingMonth,
        average_days: Number((sum / values.length).toFixed(1)),
        min_days: Math.min(...values),
        max_days: Math.max(...values),
        bookings: values.length
    };
}

module.exports = {
    recordReview,
    getRating,
    getRatingsByType,
    recordBookingLeadTime,
    getLeadTime
};
