const cassandraClient = require('../config/cassandra');
const redisClient = require('../config/redis');

async function getSiteVisits(siteId, month) {
    const cacheKey = `visits:${siteId}:${month}`;

    const cachedVisits = await redisClient.get(cacheKey);

    if (cachedVisits !== null) {
        console.log('Cache HIT! Data retrieved from Redis.');
        return Number(cachedVisits);
    }

    console.log('Cache MISS! Fetching data from Cassandra...');


    const result = await cassandraClient.execute(
        `SELECT visit_count
         FROM site_visits_by_month
         WHERE visit_month = ?
         AND site_id = ?`,
        [month, siteId],
        { prepare: true }
    );

    const visitCount = result.rowLength > 0 ? result.rows[0].visit_count : 0;


    await redisClient.set(
        cacheKey,
        String(visitCount),
        { EX: 60 }
    );

    console.log('Data stored in Redis Cache!');

    return visitCount;
}

async function run() {
    try {
        await cassandraClient.connect();
        await redisClient.connect();

        console.log('Connected to Cassandra and Redis!\n');

        const firstResult = await getSiteVisits('SITE_001', '2026-12');
        console.log('First Request - Visits:', firstResult);

        console.log('\n----------------------------\n');

        const secondResult = await getSiteVisits('SITE_001', '2026-12');
        console.log('Second Request - Visits:', secondResult);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await redisClient.quit();
        await cassandraClient.shutdown();
    }
}

run();