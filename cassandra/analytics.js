
const client = require('../config/cassandra');

async function getAnalytics(month, year) {
    const sites = await client.execute(`
        SELECT * FROM site_visits_by_month
        WHERE visit_month = ?
    `, [month], { prepare: true });

    let mostVisited = null;

    for (const r of sites.rows) {
        if (!mostVisited || r.visit_count > mostVisited.visit_count) {
            mostVisited = r;
        }
    }

    const days = await client.execute(`
        SELECT * FROM daily_visits_by_month
        WHERE visit_month = ?
    `, [month], { prepare: true });

    let busiestDay = null;

    for (const r of days.rows) {
        if (!busiestDay || r.visit_count > busiestDay.visit_count) {
            busiestDay = r;
        }
    }

    const ratings = [];

    for (const type of ['site', 'guide']) {
        const result = await client.execute(`
            SELECT * FROM rating_summary_by_entity
            WHERE entity_type = ?
        `, [type], { prepare: true });

        for (const r of result.rows) {
            if (r.rating_count > 0) {
                ratings.push({
                    type,
                    entity_id: r.entity_id,
                    average: r.rating_sum / r.rating_count
                });
            }
        }
    }

    const leadTimes = [];

    for (const siteId of ['SITE_001', 'SITE_002']) {
        const result = await client.execute(`
            SELECT lead_time_days
            FROM lead_time_by_site_month
            WHERE site_id = ? AND booking_month = ?
        `, [siteId, month], { prepare: true });

        let total = 0;

        for (const r of result.rows) {
            total += r.lead_time_days;
        }

        leadTimes.push({
            site_id: siteId,
            average: result.rows.length > 0
                ? total / result.rows.length
                : null
        });
    }

    const monthly = await client.execute(`
        SELECT * FROM monthly_visits_by_year
        WHERE visit_year = ?
    `, [year], { prepare: true });

    let monthlyStats = null;

    if (monthly.rows.length > 0) {
        let total = 0;
        let highest = monthly.rows[0];
        let lowest = monthly.rows[0];

        for (const r of monthly.rows) {
            total += r.total_visits;

            if (r.total_visits > highest.total_visits) {
                highest = r;
            }

            if (r.total_visits < lowest.total_visits) {
                lowest = r;
            }
        }

        monthlyStats = {
            highest,
            lowest,
            average: total / monthly.rows.length
        };
    }

    return {
        mostVisited,
        busiestDay,
        ratings,
        leadTimes,
        monthlyStats
    };
}

async function run() {
    try {
        await client.connect();

        const result = await getAnalytics('2026-12', 2026);

        console.log('\nHeritage Tourism Analytics\n');

        console.log('1. Most Visited Site:');
        console.log(result.mostVisited
            ? `${result.mostVisited.site_id} - ${result.mostVisited.visit_count} visits`
            : 'No visits found.');

        console.log('\n2. Busiest Day:');
        console.log(result.busiestDay
            ? `${result.busiestDay.visit_date} - ${result.busiestDay.visit_count} visits`
            : 'No daily visits found.');

        console.log('\n3. Average Ratings:');
        for (const r of result.ratings) {
            console.log(`${r.type} ${r.entity_id} - ${r.average.toFixed(2)}`);
        }

        console.log('\n4. Average Booking Lead Time:');
        for (const r of result.leadTimes) {
            console.log(r.average === null
                ? `${r.site_id} - No bookings found.`
                : `${r.site_id} - ${r.average.toFixed(2)} days`);
        }

        console.log('\n5. Monthly Visits:');

        if (result.monthlyStats) {
            console.log(`Highest: ${result.monthlyStats.highest.visit_month} - ${result.monthlyStats.highest.total_visits}`);
            console.log(`Lowest: ${result.monthlyStats.lowest.visit_month} - ${result.monthlyStats.lowest.total_visits}`);
            console.log(`Average: ${result.monthlyStats.average.toFixed(2)}`);
        } else {
            console.log('No monthly data found.');
        }

    } catch (error) {
        console.error('Analytics Error:', error);
    } finally {
        await client.shutdown();
    }
}

module.exports = { getAnalytics };

if (require.main === module) {
    run();
}
