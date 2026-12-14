
const client = require('../config/cassandra');
const { types } = require('cassandra-driver');

async function incrementSummary(table, column, where, values) {
    const selectQuery = `
        SELECT ${column} FROM ${table}
        WHERE ${where}
    `;

    const result = await client.execute(
        selectQuery,
        values,
        { prepare: true }
    );

    const currentValue = result.rows.length > 0
        ? result.rows[0][column]
        : 0;

    const updateQuery = `
        UPDATE ${table}
        SET ${column} = ?
        WHERE ${where}
    `;

    await client.execute(
        updateQuery,
        [currentValue + 1, ...values],
        { prepare: true }
    );
}

async function recordVisit(siteId, visitorId) {
    if (!siteId || !visitorId) {
        throw new Error('siteId and visitorId are required');
    }

    const visitTime = new Date();

    const dateParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Hebron',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(visitTime);

    const dateValues = {};
    dateParts.forEach(part => {
        dateValues[part.type] = part.value;
    });

    const visitDate = `${dateValues.year}-${dateValues.month}-${dateValues.day}`;
    const visitMonth = visitDate.slice(0, 7);
    const visitYear = Number(dateValues.year);
    const visitMonthNumber = Number(dateValues.month);
    const cassandraDate = types.LocalDate.fromString(visitDate);

    const eventId = types.Uuid.random();

    const result = await client.execute(`
        INSERT INTO visit_deduplication
        (site_id, visit_date, visitor_id, event_id, visit_time)
        VALUES (?, ?, ?, ?, ?)
        IF NOT EXISTS
    `, [
        siteId,
        cassandraDate,
        visitorId,
        eventId,
        visitTime
    ], { prepare: true });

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
    `, [
        siteId,
        visitMonth,
        visitTime,
        eventId,
        visitorId
    ], { prepare: true });

    await incrementSummary(
        'site_visits_by_month',
        'visit_count',
        'visit_month = ? AND site_id = ?',
        [visitMonth, siteId]
    );

    await incrementSummary(
        'daily_visits_by_month',
        'visit_count',
        'visit_month = ? AND visit_date = ?',
        [visitMonth, cassandraDate]
    );

    await incrementSummary(
        'monthly_visits_by_year',
        'total_visits',
        'visit_year = ? AND visit_month = ?',
        [visitYear, visitMonthNumber]
    );

    return {
        success: true,
        recorded: true,
        eventId: eventId.toString(),
        message: 'Visit recorded successfully'
    };
}

module.exports = { recordVisit };
