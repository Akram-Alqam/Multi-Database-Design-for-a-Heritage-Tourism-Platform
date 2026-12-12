
const { connectMongoDB, client } = require('../config/mongodb');

async function run() {
    try {
        const db = await connectMongoDB();

        const guides = db.collection('guides');
        await guides.insertMany([
            {
                _id: 'GUIDE_001',
                name: 'Khaled',
                languages: ['Arabic', 'English'],
                city: 'Bethlehem',
                experience_years: 8,
                rating: 4.8
            },
            {
                _id: 'GUIDE_002',
                name: 'Mariam',
                languages: ['Arabic', 'French'],
                city: 'Jerusalem',
                experience_years: 5,
                rating: 4.5
            }
        ]);

        console.log('1. Guides inserted');

        const guesthouses = db.collection('guesthouses');
        await guesthouses.insertMany([
            {
                _id: 'GUEST_001',
                name: 'Bethlehem Heritage House',
                city: 'Bethlehem',
                price_per_night: 60,
                amenities: ['WiFi', 'Breakfast', 'Parking']
            },
            {
                _id: 'GUEST_002',
                name: 'Hebron Old City Guesthouse',
                city: 'Hebron',
                price_per_night: 45,
                amenities: ['WiFi', 'Traditional Food']
            }
        ]);

        console.log('2. Guesthouses inserted');

        const bookings = db.collection('bookings');

        await bookings.insertMany([
            {
                _id: 'BOOK_001',
                visitor_id: 'VIS_001',
                site_id: 'SITE_001',
                booking_date: new Date('2026-12-01'),
                visit_date: new Date('2026-12-07'),
                status: 'Confirmed'
            },
            {
                _id: 'BOOK_002',
                visitor_id: 'VIS_002',
                site_id: 'SITE_002',
                booking_date: new Date('2026-12-02'),
                visit_date: new Date('2026-12-10'),
                status: 'Pending'
            }
        ]);

        console.log('3. Bookings inserted');
        const reviews = db.collection('reviews');

        await reviews.insertMany([
            {
                _id: 'REV_001',
                visitor_id: 'VIS_001',
                entity_type: 'site',
                entity_id: 'SITE_001',
                rating: 5,
                comment: 'Amazing historical place'
            },
            {
                _id: 'REV_002',
                visitor_id: 'VIS_002',
                entity_type: 'guide',
                entity_id: 'GUIDE_001',
                rating: 4,
                comment: 'Very knowledgeable guide.'
            }
        ]);

        console.log('4. Reviews inserted');

    } catch (error) {
        console.error('MongoDB Error:', error);
    } finally {
        await client.close();
    }
}

run();
