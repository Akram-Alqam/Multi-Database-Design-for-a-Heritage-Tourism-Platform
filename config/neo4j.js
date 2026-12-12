const neo4j = require('neo4j-driver');

const driver = neo4j.driver(
    'bolt://127.0.0.1:7687',
    neo4j.auth.basic('neo4j', 'HeritagePass123')
);

async function connectNeo4j() {
    await driver.verifyConnectivity();
    console.log('Connected to Neo4j successfully!');
    return driver;
}

module.exports = { connectNeo4j, driver };
