
const client = require('../config/cassandra');
const { types } = require('cassandra-driver');

async function run() {
    const eventId = types.Uuid.fromString(
        '99999999-9999-4999-8999-999999999999'
    );

    const visitTime = new Date('2026-12-12T10:00:00Z');

    try {
        await client.connect();
        console.log('Connected to Cassandra!');

        // CREATE
        await client.execute(`
            INSERT INTO visits_by_site_month
            (site_id, visit_month, visit_time, event_id, visitor_id)
            VALUES (?, ?, ?, ?, ?)
        `, ['SITE_001', '2026-12', visitTime, eventId, 'VIS_TEST'],
        { prepare: true });

        console.log('1. Visit inserted!');

        // READ
        let result = await client.execute(`
            SELECT * FROM visits_by_site_month
            WHERE site_id = ?
            AND visit_month = ?
        `, ['SITE_001', '2026-12'], { prepare: true });

        console.log('\n2. Visits:');
        result.rows.forEach(row => {
            console.log(row.visitor_id, row.visit_time);
        });

        // UPDATE
        await client.execute(`
            UPDATE visits_by_site_month
            SET visitor_id = ?
            WHERE site_id = ?
            AND visit_month = ?
            AND visit_time = ?
            AND event_id = ?
        `, [
            'VIS_UPDATED',
            'SITE_001',
            '2026-12',
            visitTime,
            eventId
        ], { prepare: true });

        console.log('\n3. Visit updated!');

        // DELETE
        await client.execute(`
            DELETE FROM visits_by_site_month
            WHERE site_id = ?
            AND visit_month = ?
            AND visit_time = ?
            AND event_id = ?
        `, [
            'SITE_001',
            '2026-12',
            visitTime,
            eventId
        ], { prepare: true });

        console.log('4. Visit deleted!');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.shutdown();
    }
}

run();
