const client = require('../config/cassandra');
const { recordVisit, getSiteVisitCount } = require('../src/visits');

async function testVisits() {
    try {
        await client.connect();

        console.log(await recordVisit('S001', 'V001', new Date('2026-12-10T09:00:00Z')));
        console.log(await recordVisit('S001', 'V001', new Date('2026-12-10T15:00:00Z')));
        console.log(await recordVisit('S001', 'V002', new Date('2026-12-10T10:00:00Z')));
        console.log(await recordVisit('S002', 'V001', new Date('2026-12-11T10:00:00Z')));

        console.log('S001 visits in 2026-12:', await getSiteVisitCount('S001', '2026-12'));
        console.log('S002 visits in 2026-12:', await getSiteVisitCount('S002', '2026-12'));
    } catch (error) {
        console.error('Test failed:', error.message);
        process.exitCode = 1;
    } finally {
        await client.shutdown();
    }
}

testVisits();