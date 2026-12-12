const { connectNeo4j, driver } = require('../config/neo4j');

async function run() {
    try {
        await connectNeo4j();

        const session = driver.session();
        const result = await session.run('RETURN "Heritage Tourism Platform" AS project');

        console.log('\n');
        console.log('Neo4j Test Result:');
        console.log(result.records[0].get('project'));
        await session.close();

    } catch (error) {
        console.error('Neo4j Error:', error);
    } finally {
        await driver.close();
    }
}

run();
