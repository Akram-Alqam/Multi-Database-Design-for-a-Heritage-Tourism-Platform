const client = require('../config/cassandra');
const { types } = require('cassandra-driver');

function validateId(value, fieldName) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new TypeError(`${fieldName} must be a non-empty string`);
    }
}

function getDateParts(visitTime) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Hebron',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(visitTime);

    const values = {};
    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return {
        date: `${values.year}-${values.month}-${values.day}`,
        year: Number(values.year),
        month: Number(values.month)
    };
}

async function recordVisit(siteId, visitorId, visitTime = new Date()) {
    validateId(siteId, 'siteId');
    validateId(visitorId, 'visitorId');

    if (!(visitTime instanceof Date) || Number.isNaN(visitTime.getTime())) {
        throw new TypeError('visitTime must be a valid Date');
    }

    const { date, year, month } = getDateParts(visitTime);
    const visitMonth = date.slice(0, 7);
    const visitDate = types.LocalDate.fromString(date);
    const eventId = types.Uuid.random();

    const result = await client.execute(`
        INSERT INTO visit_deduplication
        (site_id, visit_date, visitor_id, event_id, visit_time)
        VALUES (?, ?, ?, ?, ?)
        IF NOT EXISTS
    `, [siteId, visitDate, visitorId, eventId, visitTime], { prepare: true });

    if (!result.wasApplied()) {
        return {
            success: true,
            recorded: false,
            message: 'Visitor already visited this site today'
        };
    }

    await client.execute(`
        INSERT INTO visits_by_site_month
        (site_id, visit_month, visit_time, event_id, visitor_id)
        VALUES (?, ?, ?, ?, ?)
    `, [siteId, visitMonth, visitTime, eventId, visitorId], { prepare: true });

    await client.batch([
        {
            query: `
                UPDATE site_visits_by_month
                SET visit_count = visit_count + 1
                WHERE visit_month = ? AND site_id = ?
            `,
            params: [visitMonth, siteId]
        },
        {
            query: `
                UPDATE daily_visits_by_month
                SET visit_count = visit_count + 1
                WHERE visit_month = ? AND visit_date = ?
            `,
            params: [visitMonth, visitDate]
        },
        {
            query: `
                UPDATE monthly_visits_by_year
                SET total_visits = total_visits + 1
                WHERE visit_year = ? AND visit_month = ?
            `,
            params: [year, month]
        }
    ], { prepare: true, counter: true });

    return {
        success: true,
        recorded: true,
        eventId: eventId.toString(),
        message: 'Visit recorded successfully'
    };
}

async function getSiteVisitCount(siteId, month) {
    validateId(siteId, 'siteId');
    validateId(month, 'month');

    const result = await client.execute(`
        SELECT visit_count
        FROM site_visits_by_month
        WHERE visit_month = ? AND site_id = ?
    `, [month, siteId], { prepare: true });

    return result.rowLength > 0 ? result.first().visit_count.toNumber() : 0;
}


async function getVisitsBySiteMonth(siteId, month, limit = 10) {
    validateId(siteId, 'siteId');
    validateId(month, 'month');

    const result = await client.execute(`
        SELECT visit_time, visitor_id, event_id
        FROM visits_by_site_month
        WHERE site_id = ? AND visit_month = ?
        LIMIT ?
    `, [siteId, month, limit], { prepare: true });

    return result.rows.map(row => ({
        visitor_id: row.visitor_id,
        visit_time: row.visit_time,
        event_id: row.event_id.toString()
    }));
}

async function deleteVisit(siteId, visitorId, visitTime) {
    validateId(siteId, 'siteId');
    validateId(visitorId, 'visitorId');

    if (!(visitTime instanceof Date) || Number.isNaN(visitTime.getTime())) {
        throw new TypeError('visitTime must be a valid Date');
    }

    const { date, year, month } = getDateParts(visitTime);
    const visitMonth = date.slice(0, 7);
    const visitDate = types.LocalDate.fromString(date);

    const existing = await client.execute(`
        SELECT event_id, visit_time
        FROM visit_deduplication
        WHERE site_id = ? AND visit_date = ? AND visitor_id = ?
    `, [siteId, visitDate, visitorId], { prepare: true });

    if (existing.rowLength === 0) {
        return { success: true, deleted: false, message: 'Visit not found' };
    }

    const row = existing.first();

    await client.execute(`
        DELETE FROM visits_by_site_month
        WHERE site_id = ? AND visit_month = ? AND visit_time = ? AND event_id = ?
    `, [siteId, visitMonth, row.visit_time, row.event_id], { prepare: true });

    await client.execute(`
        DELETE FROM visit_deduplication
        WHERE site_id = ? AND visit_date = ? AND visitor_id = ?
    `, [siteId, visitDate, visitorId], { prepare: true });

    await client.batch([
        {
            query: `
                UPDATE site_visits_by_month
                SET visit_count = visit_count - 1
                WHERE visit_month = ? AND site_id = ?
            `,
            params: [visitMonth, siteId]
        },
        {
            query: `
                UPDATE daily_visits_by_month
                SET visit_count = visit_count - 1
                WHERE visit_month = ? AND visit_date = ?
            `,
            params: [visitMonth, visitDate]
        },
        {
            query: `
                UPDATE monthly_visits_by_year
                SET total_visits = total_visits - 1
                WHERE visit_year = ? AND visit_month = ?
            `,
            params: [year, month]
        }
    ], { prepare: true, counter: true });

    return { success: true, deleted: true, message: 'Visit deleted successfully' };
}


module.exports = { recordVisit, getSiteVisitCount, getVisitsBySiteMonth, deleteVisit };