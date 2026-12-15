// neo4j/scripts/seed-graph.cjs
// يزرع نفس شكل الرسمة تبع مروة (نفس الـ labels والعلاقات) بمعرّفات shared/seed-data.js
// التشغيل من جذر المشروع:  node neo4j/scripts/seed-graph.cjs

const neo4j = require('neo4j-driver');
const {
    cities, visitors, guides, sites, guesthouses,
    guideCoverage, nearbySites, bookings
} = require('../../shared/seed-data');

const URI      = process.env.NEO4J_URI      || 'bolt://127.0.0.1:7687';
const USER     = process.env.NEO4J_USERNAME || 'neo4j';
const PASSWORD = process.env.NEO4J_PASSWORD || 'HeritagePass123';
const DATABASE = process.env.NEO4J_DATABASE || 'neo4j';

const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

// زيارات الجولات المكتملة فقط — نفس منطق getCompletedTourVisits
const visits = bookings
    .filter(b => b.booking_type === 'tour' && b.status === 'completed')
    .map(b => ({
        booking_id: b.booking_id,
        visitor_id: b.visitor_id,
        guide_id:   b.guide_id,
        site_ids:   [b.site_id],
        visit_date: b.visit_date.toISOString().slice(0, 10)
    }));

const interestKeys = [...new Set(visitors.flatMap(v => v.interests))];

async function seed() {
    await driver.verifyConnectivity();
    console.log('Neo4j connected');

    const session = driver.session({ database: DATABASE });

    try {
        // مسح كامل عشان ما تختلط المعرّفات القديمة SITE-001 مع الجديدة S001
        await session.run('MATCH (n) DETACH DELETE n');
        console.log('Old graph cleared');

        await session.executeWrite(async tx => {

            // ---------- العُقد ----------

            await tx.run(`
                UNWIND $rows AS row
                MERGE (c:City {city_id: row.city_id})
                SET c.name = row.name, c.governorate = row.governorate
            `, { rows: cities });

            await tx.run(`
                UNWIND $rows AS row
                MERGE (s:Site {site_id: row.site_id})
                SET s.name = row.name, s.category = row.category, s.city_id = row.city_id
            `, { rows: sites });

            await tx.run(`
                UNWIND $rows AS row
                MERGE (v:Visitor {visitor_id: row.visitor_id})
                SET v.name = row.name, v.city_id = row.city_id
            `, { rows: visitors });

            await tx.run(`
                UNWIND $rows AS row
                MERGE (g:Guide {guide_id: row.guide_id})
                SET g.name = row.name, g.city_id = row.city_id,
                    g.languages = row.languages, g.experience_years = row.experience_years
            `, { rows: guides });

            await tx.run(`
                UNWIND $rows AS row
                MERGE (gh:Guesthouse {guesthouse_id: row.guesthouse_id})
                SET gh.name = row.name, gh.city_id = row.city_id,
                    gh.price_per_night = row.price_per_night
            `, { rows: guesthouses });

            await tx.run(`
                UNWIND $keys AS key
                MERGE (:Interest {interest_key: key})
            `, { keys: interestKeys });

            // ---------- العلاقات ----------

            await tx.run(`
                UNWIND $rows AS row
                MATCH (s:Site {site_id: row.site_id})
                MATCH (c:City {city_id: row.city_id})
                MERGE (s)-[:LOCATED_IN]->(c)
            `, { rows: sites });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (gh:Guesthouse {guesthouse_id: row.guesthouse_id})
                MATCH (c:City {city_id: row.city_id})
                MERGE (gh)-[:LOCATED_IN]->(c)
            `, { rows: guesthouses });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (v:Visitor {visitor_id: row.visitor_id})
                UNWIND row.interests AS key
                MATCH (i:Interest {interest_key: key})
                MERGE (v)-[:HAS_INTEREST]->(i)
            `, { rows: visitors });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (g:Guide {guide_id: row.guide_id})
                MATCH (s:Site {site_id: row.site_id})
                MERGE (g)-[:COVERS]->(s)
            `, { rows: guideCoverage });

            // NEAR باتجاهين عشان الاستعلام يشتغل من أي طرف
            await tx.run(`
                UNWIND $rows AS row
                MATCH (a:Site {site_id: row.site_id_1})
                MATCH (b:Site {site_id: row.site_id_2})
                MERGE (a)-[r1:NEAR]->(b) SET r1.distance_km = row.distance_km
                MERGE (b)-[r2:NEAR]->(a) SET r2.distance_km = row.distance_km
            `, { rows: nearbySites });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (v:Visitor {visitor_id: row.visitor_id})
                MATCH (g:Guide {guide_id: row.guide_id})
                MERGE (visit:Visit {booking_id: row.booking_id})
                SET visit.visit_date = row.visit_date
                MERGE (v)-[:MADE_VISIT]->(visit)
                MERGE (visit)-[:WITH_GUIDE]->(g)
                WITH visit, row
                UNWIND row.site_ids AS site_id
                MATCH (s:Site {site_id: site_id})
                MERGE (visit)-[:AT_SITE]->(s)
            `, { rows: visits });
        });

        // ---------- الفهارس ----------

        for (const [label, prop] of [
            ['Site','site_id'], ['Visitor','visitor_id'],
            ['Guide','guide_id'], ['City','city_id']
        ]) {
            await session.run(
                `CREATE INDEX ${label.toLowerCase()}_${prop} IF NOT EXISTS
                 FOR (n:${label}) ON (n.${prop})`
            );
        }

        const n = await session.run('MATCH (n) RETURN count(n) AS c');
        const r = await session.run('MATCH ()-[x]->() RETURN count(x) AS c');

        console.log(`Nodes: ${n.records[0].get('c').toNumber()}`);
        console.log(`Relationships: ${r.records[0].get('c').toNumber()}`);
        console.log('Indexes: 4');
        console.log('\nGraph seeded with unified IDs (S001, V001, G001)');

    } finally {
        await session.close();
    }
}

seed()
    .catch(error => {
        console.error('Seed failed:', error.message);
        process.exitCode = 1;
    })
    .finally(() => driver.close());
