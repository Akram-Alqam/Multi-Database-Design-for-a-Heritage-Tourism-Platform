// MongoDB/data/seed-shared.cjs
// يعبّي MongoDB من shared/seed-data.js بنفس أسماء مجموعات مريم وحقولها
// فكود services و routes تبعها بيضل يشتغل بدون أي تعديل
// التشغيل من جذر المشروع:  node MongoDB/data/seed-shared.cjs

const { MongoClient } = require('mongodb');
const {
    cities, visitors, guides, sites, guesthouses, bookings, reviews
} = require('../../shared/seed-data');

const URI    = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DBNAME = 'HeritageTourismDB';

const client = new MongoClient(URI);

// نفس أسماء المجموعات اللي بيستخدمها tourismService.js
const COLLECTIONS = [
    ['Cities',      cities],
    ['Visitors',    visitors],
    ['Guides',      guides],
    ['Sites',       sites],
    ['Guesthouses', guesthouses],
    ['Bookings',    bookings],
    ['Reviews',     reviews]
];

async function seed() {
    await client.connect();
    console.log('MongoDB Connected Successfully');

    const db = client.db(DBNAME);

    for (const [name, docs] of COLLECTIONS) {
        await db.collection(name).deleteMany({});
        await db.collection(name).insertMany(docs);
        console.log(`${name}: ${docs.length} documents`);
    }

    // ---------- الفهارس ----------
    // نفس فهارس مريم + فهارس إضافية للاستعلامات اللي بيستخدمها الدمج

    await db.collection('Sites').createIndex({ site_id: 1 }, { unique: true });
    await db.collection('Sites').createIndex({ city_id: 1 });
    await db.collection('Sites').createIndex({ category: 1 });

    await db.collection('Visitors').createIndex({ visitor_id: 1 }, { unique: true });
    await db.collection('Guides').createIndex({ guide_id: 1 }, { unique: true });

    await db.collection('Bookings').createIndex({ booking_id: 1 }, { unique: true });
    await db.collection('Bookings').createIndex({ visitor_id: 1, status: 1 });
    await db.collection('Bookings').createIndex({ visit_date: 1 });

    await db.collection('Reviews').createIndex({ review_id: 1 }, { unique: true });
    await db.collection('Reviews').createIndex({ site_id: 1, rating: -1 });
    await db.collection('Reviews').createIndex({ guide_id: 1 });

    console.log('Database indexes created.');

    // ---------- تحقق سريع ----------

    const siteReviews = await db.collection('Reviews')
        .aggregate([
            { $match: { site_id: { $exists: true } } },
            { $group: { _id: '$site_id', count: { $sum: 1 }, avg: { $avg: '$rating' } } },
            { $sort: { _id: 1 } }
        ]).toArray();

    console.log('\nReviews per site (must match Cassandra):');
    for (const row of siteReviews) {
        console.log(`  ${row._id}  ${row.count} reviews  avg ${row.avg.toFixed(2)}`);
    }
}

seed()
    .catch(error => {
        console.error('Seed failed:', error.message);
        process.exitCode = 1;
    })
    .finally(() => client.close());
