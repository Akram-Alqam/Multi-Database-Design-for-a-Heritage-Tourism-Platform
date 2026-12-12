
const { connectMongoDB, client } = require('../config/mongodb');

async function run() {
    try {
        const db = await connectMongoDB();

        const palestinianVisitors = await db.collection('visitors').find({ country: 'Palestine' }).toArray();
        console.log('\n');
        console.log('1. Visitors from Palestine:');
        console.log(palestinianVisitors);


        const religiousSites = await db.collection('heritage_sites').find({ category: 'Religious' }).toArray();
        console.log('\n');
        console.log('2. Religious Heritage Sites:');
        console.log(religiousSites);


        const englishGuides = await db.collection('guides').find({ languages: 'English' }).toArray();
        console.log('\n');
        console.log('3. English-speaking Guides:');
        console.log(englishGuides);

        const confirmedBookings = await db.collection('bookings').find({ status: 'Confirmed' }).toArray();
        console.log('\n');
        console.log('4. Confirmed Bookings:');
        console.log(confirmedBookings);



        const averageRatings = await db.collection('reviews').aggregate([
            {
                $group: {
                    _id: {
                        entity_type: '$entity_type',
                        entity_id: '$entity_id'
                    },
                    average_rating: { $avg: '$rating' },
                    total_reviews: { $sum: 1 }
                }
            }, {
                $sort: { average_rating: -1 }
            }
        ]).toArray();
        console.log('\n');
        console.log('5. Average Ratings:');
        console.log(averageRatings);
    } catch (error) {
        console.error('MongoDB Error:', error);
    } finally {
        await client.close();
    }
}

run();
