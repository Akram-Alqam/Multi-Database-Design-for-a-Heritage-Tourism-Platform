
const { connectMongoDB, client } = require('../config/mongodb');

async function run() {
    try {
        const db = await connectMongoDB();

        await db.collection('visitors').deleteOne({
            _id: 'VIS_TEST_001'
        });

        await db.collection('visitors').insertOne({
            _id: 'VIS_TEST_001',
            name: 'Test Visitor',
            email: 'test@example.com',
            country: 'Palestine',
            interests: ['History', 'Photography']
        });


        console.log('\n');
        console.log('1. Visitor inserted successfully');

        const visitor = await db.collection('visitors').findOne({
            _id: 'VIS_TEST_001'
        });

        console.log('\n');
        console.log('2. Visitor details:');
        console.log(visitor);

        await db.collection('visitors').updateOne(
            { _id: 'VIS_TEST_001' },
            {
                $set: {
                    name: 'Updated Test Visitor'
                },
                $push: {
                    interests: 'Architecture'
                }
            }
        );

        const updatedVisitor = await db.collection('visitors').findOne({
            _id: 'VIS_TEST_001'
        });

        console.log('\n');
        console.log('3. Updated visitor:');
        console.log(updatedVisitor);

        await db.collection('visitors').deleteOne({
            _id: 'VIS_TEST_001'
        });

        const deletedVisitor = await db.collection('visitors').findOne({
            _id: 'VIS_TEST_001'
        });

        console.log('\n4. Visitor after deletion:');
        console.log(deletedVisitor);

    } catch (error) {
        console.error('MongoDB Error:', error);
    } finally {
        await client.close();
    }
}

run();
