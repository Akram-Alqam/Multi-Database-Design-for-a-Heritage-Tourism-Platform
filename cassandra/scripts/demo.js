const client = require('../config/cassandra');
const { recordVisit, getSiteVisitCount, getVisitsBySiteMonth, deleteVisit } = require('../src/visits');
const { getAnalytics } = require('../src/analytics');

async function demo() {
    const visitTime = new Date('2026-12-12T10:00:00Z');

    try {
        await client.connect();

        console.log('\n1. CREATE');
        console.log(await recordVisit('S003', 'V006', visitTime));

        console.log('\n2. READ');
        console.log('S003 visits in 2026-12:', await getSiteVisitCount('S003', '2026-12'));
        console.log(await getVisitsBySiteMonth('S003', '2026-12'));

        console.log('\n3. UPDATE (a new visit updates the counters)');
        await recordVisit('S003', 'V008', visitTime);
        console.log('S003 visits in 2026-12:', await getSiteVisitCount('S003', '2026-12'));

        console.log('\n4. DELETE');
        console.log(await deleteVisit('S003', 'V006', visitTime));
        console.log('S003 visits in 2026-12:', await getSiteVisitCount('S003', '2026-12'));

        await deleteVisit('S003', 'V008', visitTime);

        console.log('\n5. ANALYTICS QUERY');
        console.log(JSON.stringify(await getAnalytics('2026-12', 2026), null, 2));
    } catch (error) {
        console.error('Demo failed:', error.message);
        process.exitCode = 1;
    } finally {
        await client.shutdown();
    }
}

demo();