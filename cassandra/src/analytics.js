const client = require('../config/cassandra');

async function getMostVisitedSite(month) {
    const result = await client.execute(`
        SELECT site_id, visit_count
        FROM site_visits_by_month
        WHERE visit_month = ?
    `, [month], { prepare: true });

    let mostVisited = null;

    for (const row of result.rows) {
        const count = row.visit_count.toNumber();

        if (!mostVisited || count > mostVisited.visit_count) {
            mostVisited = { site_id: row.site_id, visit_count: count };
        }
    }

    return mostVisited;
}

async function getBusiestDay(month) {
    const result = await client.execute(`
        SELECT visit_date, visit_count
        FROM daily_visits_by_month
        WHERE visit_month = ?
    `, [month], { prepare: true });

    let busiestDay = null;

    for (const row of result.rows) {
        const count = row.visit_count.toNumber();

        if (!busiestDay || count > busiestDay.visit_count) {
            busiestDay = { visit_date: row.visit_date.toString(), visit_count: count };
        }
    }

    return busiestDay;
}

async function getMonthlyStats(year) {
    const result = await client.execute(`
        SELECT visit_month, total_visits
        FROM monthly_visits_by_year
        WHERE visit_year = ?
    `, [year], { prepare: true });

    if (result.rows.length === 0) {
        return null;
    }

    const months = result.rows.map(row => ({
        visit_month: row.visit_month,
        total_visits: row.total_visits.toNumber()
    }));

    let highest = months[0];
    let lowest = months[0];
    let total = 0;

    for (const item of months) {
        total += item.total_visits;

        if (item.total_visits > highest.total_visits) {
            highest = item;
        }

        if (item.total_visits < lowest.total_visits) {
            lowest = item;
        }
    }

    return {
        highest,
        lowest,
        average: total / months.length
    };
}

async function getAnalytics(month, year) {
    const [mostVisited, busiestDay, monthlyStats] = await Promise.all([
        getMostVisitedSite(month),
        getBusiestDay(month),
        getMonthlyStats(year)
    ]);

    return { mostVisited, busiestDay, monthlyStats };
}

module.exports = { getAnalytics, getMostVisitedSite, getBusiestDay, getMonthlyStats };