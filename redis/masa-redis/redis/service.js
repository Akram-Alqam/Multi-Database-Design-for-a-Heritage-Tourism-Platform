const { client } = require('../config/redis');
const { randomUUID } = require('node:crypto');

function createRedisService(prefix = 'heritage') {

    // Generate Redis keys
    const key = (...parts) => [prefix, ...parts].join(':');

    // Session management

    async function createSession(visitorId, ttl = 1800) {
        const sessionId = randomUUID();

        const session = {
            visitor_id: visitorId,
            login_at: new Date().toISOString()
        };

        await client.set(
            key('session', sessionId),
            JSON.stringify(session),
            { EX: ttl }
        );

        return sessionId;
    }

    async function getSession(sessionId) {
        const data = await client.get(
            key('session', sessionId)
        );

        return data ? JSON.parse(data) : null;
    }

    async function updateSession(sessionId, updates) {
        const session = await getSession(sessionId);

        if (!session) return false;

        // Update session without changing its TTL
        const result = await client.sendCommand([
            'SET',
            key('session', sessionId),
            JSON.stringify({ ...session, ...updates }),
            'XX',
            'KEEPTTL'
        ]);

        return result === 'OK';
    }

    async function deleteSession(sessionId) {
        return client.del(
            key('session', sessionId)
        );
    }

    async function getSessionTTL(sessionId) {
        return client.ttl(
            key('session', sessionId)
        );
    }

    // Cache operations

    async function setCache(type, id, data, ttl = 300) {
        await client.set(
            key('cache', type, id),
            JSON.stringify(data),
            { EX: ttl }
        );
    }

    async function getCache(type, id) {
        const data = await client.get(
            key('cache', type, id)
        );

        return data ? JSON.parse(data) : null;
    }

    async function invalidateCache(type, id) {
        return client.del(
            key('cache', type, id)
        );
    }

    // Check Redis before accessing the main database

    async function getOrLoad(type, id, loader, ttl = 300) {
        const cached = await getCache(type, id);

        if (cached !== null) {
            return {
                source: 'CACHE HIT',
                data: cached
            };
        }

        const data = await loader();

        if (data !== null && data !== undefined) {
            await setCache(type, id, data, ttl);
        }

        return {
            source: 'CACHE MISS',
            data
        };
    }

    // Heritage sites and visited sites

    async function addHeritageSites(siteIds) {
        return client.sAdd(
            key('sites', 'all'),
            siteIds
        );
    }

    async function getVisitedSites(visitorId) {
        return client.sMembers(
            key('visitor', visitorId, 'visited')
        );
    }

    // Find sites that the visitor has not visited

    async function getUnvisitedSites(visitorId) {
        return client.sendCommand([
            'SDIFF',
            key('sites', 'all'),
            key('visitor', visitorId, 'visited')
        ]);
    }

    // Record visits and update site popularity

    async function recordVisit(visitorId, siteId) {
        return client.multi()
            .sAdd(
                key('visitor', visitorId, 'visited'),
                siteId
            )
            .zIncrBy(
                key('sites', 'popular'),
                1,
                siteId
            )
            .exec();
    }

    // Return the most visited sites in descending order

    async function getPopularSites(limit = 5) {
        if (!Number.isInteger(limit) || limit < 1) {
            throw new Error('Invalid limit');
        }

        const result = await client.zRangeWithScores(
            key('sites', 'popular'),
            0,
            limit - 1,
            { REV: true }
        );

        return result.map(item => ({
            site_id: item.value,
            visits: Number(item.score)
        }));
    }

    // Functions used by the demo and other modules

    return {
        createSession,
        getSession,
        updateSession,
        deleteSession,
        getSessionTTL,
        setCache,
        getCache,
        invalidateCache,
        getOrLoad,
        addHeritageSites,
        getVisitedSites,
        getUnvisitedSites,
        recordVisit,
        getPopularSites
    };
}

module.exports = {
    createRedisService,
    ...createRedisService()
};
