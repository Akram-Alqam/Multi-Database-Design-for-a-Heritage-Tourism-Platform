const { MongoClient } = require('mongodb');
const neo4j = require('neo4j-driver');
const cassandraDriver = require('cassandra-driver');
const { createClient } = require('redis');

const MONGO_DB = 'HeritageTourismDB';
const MONTH = '2026-12';

const mongo = new MongoClient(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017', {serverSelectionTimeoutMS:5000});

const graph = neo4j.driver(
    process.env.NEO4J_URI || 'bolt://127.0.0.1:7687',
    neo4j.auth.basic(
        process.env.NEO4J_USERNAME || 'neo4j',
        process.env.NEO4J_PASSWORD || 'HeritagePass123'
    )
);

const cassandra = new cassandraDriver.Client({
    contactPoints: ['127.0.0.1'],
    localDataCenter: 'datacenter1',
    keyspace: 'heritage_tourism'
});

const redis = createClient({ url: 'redis://127.0.0.1:6379' });
redis.on('error', error => console.error('Redis:', error.message));

let dbCalls = 0;

const GRAPH_QUERIES = {
    nearby: `
        MATCH (s:Site {site_id: $id})-[r:NEAR]->(o:Site)
        RETURN o.site_id AS id, o.name AS name, r.distance_km AS km
        ORDER BY r.distance_km`,
    sameCity: `
        MATCH (s:Site {site_id: $id})-[:LOCATED_IN]->(c:City)<-[:LOCATED_IN]-(o:Site)
        WHERE o.site_id <> $id
        RETURN o.site_id AS id, o.name AS name LIMIT 5`,
    guides: `
        MATCH (g:Guide)-[:COVERS]->(s:Site {site_id: $id})
        RETURN g.guide_id AS id, g.name AS name, g.languages AS langs`,
    alsoVisited: `
        MATCH (v:Visitor)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(s:Site {site_id: $id})
        MATCH (v)-[:HAS_INTEREST]->(:Interest)<-[:HAS_INTEREST]-(other:Visitor)
        WHERE other.visitor_id <> v.visitor_id
        MATCH (other)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(rec:Site)
        WHERE rec.site_id <> $id
        RETURN DISTINCT rec.site_id AS id, rec.name AS name LIMIT 5`
};

async function getSiteDetails(db, siteId) {
    dbCalls++;
    return db.collection('Sites').findOne({ site_id: siteId });
}

async function getTopReviews(db, siteId) {
    dbCalls++;
    return db.collection('Reviews')
        .find({ site_id: siteId })
        .sort({ rating: -1 })
        .limit(3)
        .toArray();
}

async function getGraphContext(siteId) {
    dbCalls++;
    const session = graph.session();

    try {
        const context = {};

        for (const [name, query] of Object.entries(GRAPH_QUERIES)) {
            const result = await session.run(query, { id: siteId });

            context[name] = result.records.map(record => ({
                id: record.get('id'),
                name: record.get('name'),
                km: record.keys.includes('km') ? record.get('km') : undefined,
                langs: record.keys.includes('langs') ? record.get('langs') : undefined
            }));
        }

        return context;
    } finally {
        await session.close();
    }
}

async function getAnalytics(siteId) {
    dbCalls++;
    const stats = { visits: null, rating: null, reviews: 0, lead: null, available: true };

    try {
        const visits = await cassandra.execute(
            'SELECT visit_count FROM site_visits_by_month WHERE visit_month = ? AND site_id = ?',
            [MONTH, siteId], { prepare: true });

        if (visits.rowLength) stats.visits = Number(visits.rows[0].visit_count);

        const rating = await cassandra.execute(
            'SELECT rating_sum, rating_count FROM rating_summary_by_entity WHERE entity_type = ? AND entity_id = ?',
            ['site', siteId], { prepare: true });

        if (rating.rowLength) {
            const sum = Number(rating.rows[0].rating_sum);
            stats.reviews = Number(rating.rows[0].rating_count);
            if (stats.reviews) stats.rating = Number((sum / stats.reviews).toFixed(2));
        }

        const lead = await cassandra.execute(
            'SELECT lead_time_days FROM lead_time_by_site_month WHERE site_id = ? AND booking_month = ?',
            [siteId, MONTH], { prepare: true });

        if (lead.rowLength) {
            const days = lead.rows.map(row => row.lead_time_days);
            stats.lead = Number((days.reduce((a, b) => a + b, 0) / days.length).toFixed(1));
        }
    } catch (error) {
        stats.available = false;
        console.warn('   (Cassandra:', error.message, ')');
    }

    return stats;
}

const cacheKey = siteId => `heritage:cache:sitepage:${siteId}`;

async function getSitePage(db, siteId) {
    const cached = await redis.get(cacheKey(siteId));
    if (cached) return { source: 'CACHE HIT', data: JSON.parse(cached) };

    const [details, reviews, graphContext, analytics] = await Promise.all([
        getSiteDetails(db, siteId),
        getTopReviews(db, siteId),
        getGraphContext(siteId),
        getAnalytics(siteId)
    ]);

    const page = { site_id: siteId, details, reviews, graph: graphContext, analytics };
    if (details && analytics.available !== false) await redis.set(cacheKey(siteId), JSON.stringify(page), { EX: 300 });

    return { source: 'CACHE MISS', data: page };
}

function section(title, items, format) {
    console.log(`\n-- ${title} --`);
    console.log(items.length ? items.map(format).join('\n') : '   none');
}

function render(result) {
    const page = result.data;
    console.log(`\n[ ${result.source} ]`);

    console.log('\n-- Site details  ·  MongoDB --');
    console.log(page.details
        ? `   ${page.details.name}\n   ${page.details.category} · ${page.details.city_id}`
        : '   none');

    section('Nearby sites  ·  Neo4j', page.graph.nearby,
        s => `   ${s.id}  ${s.name}  (${s.km} km)`);

    section('Same city  ·  Neo4j', page.graph.sameCity,
        s => `   ${s.id}  ${s.name}`);

    section('Guides covering this site  ·  Neo4j', page.graph.guides,
        g => `   ${g.id}  ${g.name}  [${(g.langs || []).join(', ')}]`);

    section('Similar visitors also visited  ·  Neo4j', page.graph.alsoVisited,
        s => `   ${s.id}  ${s.name}`);

    section('Top reviews  ·  MongoDB', page.reviews,
        r => `   ${r.rating}/5  ${r.comment || ''}`);

    console.log('\n-- Analytics  ·  Cassandra --');
    console.log(`   Visits ${MONTH}:     ${page.analytics.visits ?? 'none'}`);
    console.log(`   Average rating:    ${page.analytics.rating ?? 'none'}  (${page.analytics.reviews} reviews)`);
    console.log(`   Booking to visit:  ${page.analytics.lead ?? 'none'} days`);
}

async function request(db, siteId, label) {
    console.log(`\n\n>>> ${label}`);
    dbCalls = 0;
    const started = Date.now();
    render(await getSitePage(db, siteId));
    console.log(`\n   Database calls: ${dbCalls}   |   ${Date.now() - started} ms`);
}

async function run() {
    const siteId = process.argv[2] || 'S002';

    try {
        await mongo.connect();
        await graph.verifyConnectivity();
        await cassandra.connect();
        await redis.connect();
        console.log('MongoDB · Neo4j · Cassandra · Redis connected');

        const db = mongo.db(MONGO_DB);
        await redis.del(cacheKey(siteId));

        console.log(`\n==============  SITE PAGE ${siteId}  ==============`);

        await request(db, siteId, 'First request');
        await request(db, siteId, 'Second request - same site');

        console.log('\n==================================================');
        console.log('   Second request hit zero databases - served by Redis');
        console.log('==================================================\n');
    } catch (error) {
        console.error('\nIntegration error:', error.message);
        process.exitCode = 1;
    } finally {
        await mongo.close().catch(() => {});
        await graph.close().catch(() => {});
        await cassandra.shutdown().catch(() => {});
        if (redis.isOpen) await redis.quit().catch(() => {});
    }
}

async function connectAll() {
    await mongo.connect(); await graph.verifyConnectivity(); await cassandra.connect(); await redis.connect();
    return mongo.db(MONGO_DB);
}
async function closeAll() {
    await Promise.allSettled([mongo.close(), graph.close(), cassandra.shutdown(), redis.isOpen ? redis.quit() : Promise.resolve()]);
}
module.exports = { connectAll, closeAll, getSitePage, clearSiteCache: id => redis.del(cacheKey(id)), MONTH };
if (require.main === module) run();
