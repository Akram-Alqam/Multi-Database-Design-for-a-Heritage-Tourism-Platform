const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const { client, connectRedis } = require('../config/redis');

const { createRedisService } = require('./service');

const prefix = `heritage:demo:${randomUUID()}`;
const redis = createRedisService(prefix);

async function demo() {

    try {

        await connectRedis();

        console.log('\n====================================');
        console.log('HERITAGE TOURISM PLATFORM');
        console.log('REDIS IMPLEMENTATION - MASA AMRO');
        console.log('====================================');

        // 1. SESSION CRUD

        console.log('\n--- 1. SESSION CRUD ---');

        const sessionId = await redis.createSession(
            'visitor_001', 1800
        );

        console.log('CREATE:', sessionId);

        console.log('READ:',
            await redis.getSession(sessionId)
        );

        await redis.updateSession(sessionId, {
            preferred_language: 'Arabic'
        });

        const updated = await redis.getSession(sessionId);

        console.log('UPDATE:', updated);

        assert.equal(updated.preferred_language, 'Arabic');

        console.log('TTL:',
            await redis.getSessionTTL(sessionId),
            'seconds'
        );

        await redis.deleteSession(sessionId);

        assert.equal(
            await redis.getSession(sessionId), null
        );

        console.log('DELETE: Session removed');


        // 2. TTL EXPIRATION

        console.log('\n--- 2. TTL EXPIRATION ---');

        const temporary = await redis.createSession(
            'visitor_002', 1
        );

        console.log('Temporary session created');

        await new Promise(resolve =>
            setTimeout(resolve, 1500)
        );

        assert.equal(
            await redis.getSession(temporary), null
        );

        console.log('Session expired automatically');


        // 3. SITE CACHING

        console.log('\n--- 3. SITE CACHING ---');

        let databaseReads = 0;

        let site = {
            site_id: 'site_001',
            name: 'Church of the Nativity',
            city: 'Bethlehem',
            rating: 4.8
        };

        const loadSite = async () => {
            databaseReads++;
            return site;
        };

        const first = await redis.getOrLoad(
            'site', 'site_001', loadSite
        );

        console.log('First request:', first);

        assert.equal(first.source, 'CACHE MISS');

        const second = await redis.getOrLoad(
            'site', 'site_001', loadSite
        );

        console.log('Second request:', second);

        assert.equal(second.source, 'CACHE HIT');

        assert.equal(databaseReads, 1);

        console.log('Source reads:', databaseReads);


        // 4. CACHE INVALIDATION

        console.log('\n--- 4. CACHE INVALIDATION ---');

        site = { ...site, rating: 4.9 };

        await redis.invalidateCache(
            'site', 'site_001'
        );

        const refreshed = await redis.getOrLoad(
            'site', 'site_001', loadSite
        );

        assert.equal(refreshed.data.rating, 4.9);

        console.log('Updated site:', refreshed);


        // 5. TOUR CACHING

        console.log('\n--- 5. TOUR CACHING ---');

        await redis.setCache(
            'tours',
            'Bethlehem',
            [
                {
                    tour_id: 'tour_001',
                    name: 'Bethlehem Heritage Tour'
                },
                {
                    tour_id: 'tour_002',
                    name: 'Old City Walking Tour'
                }
            ],
            300
        );

        const tours = await redis.getCache(
            'tours', 'Bethlehem'
        );

        assert.equal(tours.length, 2);

        console.table(tours);


        // 6. SET DIFFERENCE

        console.log('\n--- 6. SET DIFFERENCE ---');

        await redis.addHeritageSites([
            'site_001',
            'site_002',
            'site_003',
            'site_004',
            'site_005'
        ]);

        await redis.recordVisit(
            'visitor_001', 'site_001'
        );

        await redis.recordVisit(
            'visitor_001', 'site_002'
        );

        console.log('Visited sites:',
            await redis.getVisitedSites('visitor_001')
        );

        const unvisited = await redis.getUnvisitedSites(
            'visitor_001'
        );

        assert.deepEqual(unvisited.sort(), [
            'site_003',
            'site_004',
            'site_005'
        ]);

        console.log('Recommended unvisited sites:',
            unvisited
        );


        // 7. SORTED SETS

        console.log('\n--- 7. MOST VISITED SITES ---');

        await redis.recordVisit('visitor_002', 'site_001');
        await redis.recordVisit('visitor_003', 'site_001');
        await redis.recordVisit('visitor_002', 'site_002');
        await redis.recordVisit('visitor_003', 'site_003');

        const popular = await redis.getPopularSites(3);

        console.table(popular);

        assert.deepEqual(
            popular.map(site => site.visits),
            [3, 2, 1]
        );


        // 8. ANALYTICS CACHE INTEGRATION

        console.log('\n--- 8. ANALYTICS CACHE ---');

        const loadAnalytics = async () => ({
            site_id: 'site_001',
            total_visits: 120,
            average_rating: 4.8
        });

        console.log('First analytics request:',
            await redis.getOrLoad(
                'analytics', 'site_001', loadAnalytics
            )
        );

        const analytics = await redis.getOrLoad(
            'analytics', 'site_001', loadAnalytics
        );

        assert.equal(analytics.source, 'CACHE HIT');

        console.log('Second analytics request:', analytics);

        console.log('\n====================================');
        console.log('ALL DEMO TESTS PASSED SUCCESSFULLY');
        console.log('====================================');

    } finally {

        if (client.isReady) {

            await client.del([
                `${prefix}:sites:all`,
                `${prefix}:sites:popular`,
                `${prefix}:visitor:visitor_001:visited`,
                `${prefix}:visitor:visitor_002:visited`,
                `${prefix}:visitor:visitor_003:visited`,
                `${prefix}:cache:site:site_001`,
                `${prefix}:cache:tours:Bethlehem`,
                `${prefix}:cache:analytics:site_001`
            ]);

            await client.quit();
        }
    }
}

demo().catch(error => {
    console.error('Demo failed:', error);
    process.exitCode = 1;
});
