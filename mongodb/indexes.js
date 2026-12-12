const { connectMongoDB, client } = require('../config/mongodb');

async function run() {
    try {
        const db = await connectMongoDB();

        await db.collection('visitors').createIndex({country: 1});

        await db.collection('heritage_sites').createIndex({city: 1});

        await db.collection('guides').createIndex({languages: 1});

        await db.collection('bookings').createIndex({status: 1});

        await db.collection('reviews').createIndex({entity_type: 1, entity_id: 1});

        console.log('\n');
        console.log('all indexes created successfully');

        const collections = [
            'visitors',
            'heritage_sites',
            'guides',
            'bookings',
            'reviews'
        ];

        for (const name of collections) {
            const indexes = await db.collection(name).indexes();
            console.log('\n');
            console.log(`Indexes in ${name}:`);
            console.log(indexes);
        }

    } catch (error) {
        console.error('MongoDB Error:', error);
    } finally {
        await client.close();
    }
}

run();
