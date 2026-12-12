const { connectNeo4j, driver } = require('../config/neo4j');

async function run() {
    try {
        await connectNeo4j();
        const session = driver.session();

        await session.run(`
            CREATE INDEX visitor_id_index IF NOT EXISTS
            FOR (v:Visitor)
            ON (v.id)
        `);

        await session.run(`
            CREATE INDEX heritage_site_id_index IF NOT EXISTS
            FOR (s:HeritageSite)
            ON (s.id)
        `);

        await session.run(`
            CREATE INDEX guide_id_index IF NOT EXISTS
            FOR (g:Guide)
            ON (g.id)
        `);

        await session.run(`
            CREATE INDEX guesthouse_id_index IF NOT EXISTS
            FOR (g:Guesthouse)
            ON (g.id)
        `);

        console.log('\n');
        console.log('all Neo4j indexes created successfully');

        const result = await session.run(`
            SHOW INDEXES
            YIELD name, labelsOrTypes, properties, state
            RETURN name, labelsOrTypes, properties, state
        `);

        console.log('\n');
        console.log('Indexes Summary:');

        result.records.forEach(record => {
            console.log({name: record.get('name'), labels: record.get('labelsOrTypes'), properties: record.get('properties'), state: record.get('state')});
        });

        await session.close();
    } catch (error) {
        console.error('Neo4j Error:', error);
    } finally {
        await driver.close();
    }
}

run();
