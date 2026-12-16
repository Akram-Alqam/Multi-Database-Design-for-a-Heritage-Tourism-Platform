const fs = require('fs');
const path = require('path');
const cassandra = require('cassandra-driver');

const client = new cassandra.Client({
    contactPoints: ['127.0.0.1'],
    localDataCenter: 'datacenter1'
});

function readStatements() {
    const files = ['schema.cql', 'schema-analytics.cql'];
    return files.map(name => fs.readFileSync(path.join(__dirname, '..', 'db', name), 'utf8')).join('\n').replace(/^\s*--.*$/gm, '')
        .split(';')
        .map(statement => statement.trim())
        .filter(Boolean);
}

async function setupSchema() {
    try {
        await client.connect();

        if (process.argv.includes('--reset')) {
            await client.execute('DROP KEYSPACE IF EXISTS heritage_tourism');
            console.log('Old keyspace dropped');
        }

        for (const statement of readStatements()) {
            await client.execute(statement);
            console.log('OK:', statement.split('\n')[0]);
        }

        const result = await client.execute(
            'SELECT table_name FROM system_schema.tables WHERE keyspace_name = ?',
            ['heritage_tourism'],
            { prepare: true }
        );

        console.log('\nTables in heritage_tourism:');
        result.rows.forEach(row => console.log(`- ${row.table_name}`));
        console.log('\nSchema is ready');
    } catch (error) {
        console.error('Schema setup failed:', error.message);
        process.exitCode = 1;
    } finally {
        await client.shutdown();
    }
}

setupSchema();