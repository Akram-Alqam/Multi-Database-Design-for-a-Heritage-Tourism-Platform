// cassandra/scripts/seed-ratings.js
// يعبّي جدولي التقييمات والـ lead time من shared/seed-data.js
// التشغيل:  node scripts/seed-ratings.js

const client = require('../config/cassandra');
const { reviews, bookings } = require('../../shared/seed-data');
const { recordReview, recordBookingLeadTime, getRatingsByType, getLeadTime } = require('../src/ratings');

async function seed() {
    let reviewsRecorded = 0;
    let bookingsRecorded = 0;

    for (const review of reviews) {
        const result = await recordReview(review);
        if (result.recorded) reviewsRecorded++;
    }

    for (const booking of bookings) {
        const result = await recordBookingLeadTime(booking);
        if (result.recorded) bookingsRecorded++;
    }

    console.log(`Reviews recorded:  ${reviewsRecorded}`);
    console.log(`Bookings recorded: ${bookingsRecorded}`);

    // --- عرض النتائج ---

    console.log('\nAverage rating per site:');
    for (const row of await getRatingsByType('site')) {
        console.log(`  ${row.entity_id}  ${row.average}  (${row.total_reviews} reviews)`);
    }

    console.log('\nAverage rating per guide:');
    for (const row of await getRatingsByType('guide')) {
        console.log(`  ${row.entity_id}  ${row.average}  (${row.total_reviews} reviews)`);
    }

    console.log('\nBooking lead time:');
    for (const month of ['2026-09', '2026-10', '2026-11', '2026-12']) {
        for (const siteId of ['S001', 'S002', 'S003', 'S004', 'S005', 'S006']) {
            const lead = await getLeadTime(siteId, month);
            if (lead.bookings > 0) {
                console.log(`  ${siteId} ${month}  avg ${lead.average_days}d  (min ${lead.min_days}, max ${lead.max_days}, n=${lead.bookings})`);
            }
        }
    }
}

seed()
    .catch(error => {
        console.error('Seed failed:', error.message);
        process.exitCode = 1;
    })
    .finally(() => client.shutdown());
