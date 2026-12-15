const client = require('../config/cassandra');
const { getAnalytics } = require('../src/analytics');

async function testAnalytics() {
    try {
        await client.connect();

        const result = await getAnalytics('2026-12', 2026);

        console.log('\nHeritage Tourism Analytics (Cassandra)\n');

        console.log('1. Most Visited Site:');
        console.log(result.mostVisited
            ? `${result.mostVisited.site_id} - ${result.mostVisited.visit_count} visits`
            : 'No visits found');

        console.log('\n2. Busiest Day:');
        console.log(result.busiestDay
            ? `${result.busiestDay.visit_date} - ${result.busiestDay.visit_count} visits`
            : 'No daily visits found');

        console.log('\n3. Monthly Visits (2026):');

        if (result.monthlyStats) {
            const { highest, lowest, average } = result.monthlyStats;
            console.log(`Highest: month ${highest.visit_month} - ${highest.total_visits}`);
            console.log(`Lowest: month ${lowest.visit_month} - ${lowest.total_visits}`);
            console.log(`Average: ${average.toFixed(2)}`);
        } else {
            console.log('No monthly data found');
        }
    } catch (error) {
        console.error('Analytics test failed:', error.message);
        process.exitCode = 1;
    } finally {
        await client.shutdown();
    }
}

testAnalytics();