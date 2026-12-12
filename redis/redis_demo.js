const redisClient = require('../config/redis');

async function run() {
    try {
        await redisClient.connect();

        console.log('Connected to Redis!');

        const session = {
            visitor_id: 'VIS_001',
            username: 'Ahmad',
            role: 'visitor'
        };

        await redisClient.set(
            'session:VIS_001',
            JSON.stringify(session),
            { EX: 3600 }
        );

        console.log('\n1. Session stored!');

        const storedSession = await redisClient.get('session:VIS_001');

        console.log('\n2. Retrieved Session:');
        console.log(JSON.parse(storedSession));

        const site = {
            site_id: 'SITE_001',
            name: 'Church of the Nativity',
            city: 'Bethlehem',
            rating: 4.5
        };

        await redisClient.set(
            'site:SITE_001',
            JSON.stringify(site),
            { EX: 300 }
        );

        console.log('\n');
        console.log('3. Site information cached!');

        const cachedSite = await redisClient.get('site:SITE_001');

        console.log('\n');
        console.log('4. Retrieved Site:');
        console.log(JSON.parse(cachedSite));


        session.username = 'Akram Alqam';

        await redisClient.set(
            'session:VIS_001',
            JSON.stringify(session),
            { EX: 3600 }
        );

        console.log('\n');
        console.log('5. Session updated!');

        const updatedSession = await redisClient.get('session:VIS_001');

        console.log('\n');
        console.log('6. Updated Session:');
        console.log(JSON.parse(updatedSession));

        await redisClient.del('site:SITE_001');
        console.log('\n');
        console.log('7. Cached site deleted!');

        const deletedSite = await redisClient.get('site:SITE_001');
        console.log('\n');
        console.log('8. Site after deletion:');
        console.log(deletedSite);
    } catch (error) {
        console.error('Redis Error:', error);
    } finally {
        await redisClient.quit();
    }
}

run();