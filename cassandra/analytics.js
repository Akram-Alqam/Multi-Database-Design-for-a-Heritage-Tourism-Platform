
const client = require('../config/cassandra');

async function run() {
    try {
        await client.connect();

        console.log('Connected to Cassandra!');
        console.log('\n========== HERITAGE TOURISM ANALYTICS ==========\n');

        // 1. Most Visited Sites
        const sites = await client.execute(`
            SELECT * FROM site_visits_by_month
            WHERE visit_month = '2026-12'
        `);

        const mostVisited = sites.rows.reduce((max, row) =>
            row.visit_count > max.visit_count ? row : max
        );

        console.log('1. Most Visited Site:');
        console.log(mostVisited.site_id, '-', mostVisited.visit_count, 'visits');


        // 2. Busiest Day
        const days = await client.execute(`
            SELECT * FROM daily_visits_by_month
            WHERE visit_month = '2026-12'
        `);

        const busiestDay = days.rows.reduce((max, row) =>
            row.visit_count > max.visit_count ? row : max
        );

        console.log('\n2. Busiest Day:');
        console.log(busiestDay.visit_date.toString(), '-', busiestDay.visit_count, 'visits');


        // 3. Average Ratings
        console.log('\n3. Average Ratings:');

        for (const type of ['site', 'guide']) {
            const result = await client.execute(`
                SELECT * FROM rating_summary_by_entity
                WHERE entity_type = ?
            `, [type], { prepare: true });

            result.rows.forEach(row => {
                const average = row.rating_sum / row.rating_count;

                console.log(
                    type,
                    row.entity_id,
                    '- Average:',
                    average.toFixed(2)
                );
            });
        }


        // 4. Average Booking Lead Time
        console.log('\n4. Average Booking Lead Time:');

        for (const siteId of ['SITE_001', 'SITE_002']) {
            const result = await client.execute(`
                SELECT lead_time_days
                FROM lead_time_by_site_month
                WHERE site_id = ?
                AND booking_month = '2026-12'
            `, [siteId], { prepare: true });

            const total = result.rows.reduce(
                (sum, row) => sum + row.lead_time_days, 0
            );

            const average = total / result.rows.length;

            console.log(siteId, '- Average:', average.toFixed(2), 'days');
        }


        // 5. Monthly Visits
        const monthly = await client.execute(`
            SELECT * FROM monthly_visits_by_year
            WHERE visit_year = 2026
        `);

        const values = monthly.rows.map(row => row.total_visits);

        const maxVisits = Math.max(...values);
        const minVisits = Math.min(...values);
        const averageVisits = values.reduce((sum, value) => sum + value, 0)
            / values.length;

        const peakMonth = monthly.rows.find(
            row => row.total_visits === maxVisits
        );

        const lowestMonth = monthly.rows.find(
            row => row.total_visits === minVisits
        );

        console.log('\n5. Monthly Visits:');
        console.log('Highest:', peakMonth.visit_month, '-', maxVisits);
        console.log('Lowest:', lowestMonth.visit_month, '-', minVisits);
        console.log('Average:', averageVisits.toFixed(2));

    } catch (error) {
        console.error('Analytics Error:', error);
    } finally {
        await client.shutdown();
    }
}

run();
