
const { connectNeo4j, driver } = require('../config/neo4j');

async function run() {
    try {
        await connectNeo4j();
        const session = driver.session();

        await session.run(`
            MATCH (v:Visitor {id: 'VIS_001'})
            MATCH (s:HeritageSite {id: 'SITE_001'})
            MERGE (v)-[:VISITED]->(s)
        `);

        await session.run(`
            MATCH (v:Visitor {id: 'VIS_002'})
            MATCH (s:HeritageSite {id: 'SITE_002'})
            MERGE (v)-[:VISITED]->(s)
        `);

        await session.run(`
            MATCH (v:Visitor {id: 'VIS_001'})
            MATCH (s:HeritageSite {id: 'SITE_001'})
            MERGE (v)-[:BOOKED]->(s)
        `);

        await session.run(`
            MATCH (v:Visitor {id: 'VIS_002'})
            MATCH (s:HeritageSite {id: 'SITE_002'})
            MERGE (v)-[:BOOKED]->(s)
        `);

        await session.run(`
            MATCH (g:Guide {id: 'GUIDE_001'})
            MATCH (s:HeritageSite {id: 'SITE_001'})
            MERGE (g)-[:GUIDES]->(s)
        `);

        await session.run(`
            MATCH (g:Guide {id: 'GUIDE_002'})
            MATCH (s:HeritageSite {id: 'SITE_002'})
            MERGE (g)-[:GUIDES]->(s)
        `);

        await session.run(`
            MATCH (s:HeritageSite)
            MERGE (c:City {name: s.city})
            MERGE (s)-[:LOCATED_IN]->(c)
        `);

        console.log('\n');

        await session.run(`
            MATCH (g:Guesthouse)
            MERGE (c:City {name: g.city})
            MERGE (g)-[:LOCATED_IN]->(c)
        `);
        
        console.log('all relationships created successfully');

        const result = await session.run(`
            MATCH ()-[r]->()
            RETURN type(r) AS relationship, count(r) AS total
        `);
        
        console.log('\n');
        console.log('Relationships Summary:');

        result.records.forEach(record => {
            console.log(record.get('relationship'),record.get('total').toNumber());
        });

        await session.close();
    } catch (error) {
        console.error('Neo4j Error:', error);
    } finally {
        await driver.close();
    }
}

run();
