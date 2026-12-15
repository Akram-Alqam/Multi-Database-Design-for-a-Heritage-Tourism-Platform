const client = require('../config/cassandra');
const { getCompletedTourVisits } = require('../../shared/seed-data');
const { recordVisit } = require('../src/visits');

async function seed() {
    try {
        await client.connect();

        let recorded = 0;
        let skipped = 0;

        for (const visit of getCompletedTourVisits()) {
            const result = await recordVisit(visit.site_id, visit.visitor_id, visit.visit_time);

            if (result.recorded) {
                recorded++;
            } else {
                skipped++;
            }
        }

        console.log(`Visits recorded: ${recorded}`);
        console.log(`Visits skipped (already recorded): ${skipped}`);
    } catch (error) {
        console.error('Seeding failed:', error.message);
        process.exitCode = 1;
    } finally {
        await client.shutdown();
    }
}

seed();