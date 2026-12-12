const { connectNeo4j, driver } = require('../config/neo4j');

async function run() {
    try {
        await connectNeo4j();
        const session = driver.session();

        await session.run(`
            UNWIND $visitors AS visitor
            MERGE (v:Visitor {id: visitor.id})
            SET v.name = visitor.name,
                v.country = visitor.country,
                v.interests = visitor.interests
        `, {
            visitors: [
                {
                    id: 'VIS_001',
                    name: 'Ahmad',
                    country: 'Palestine',
                    interests: ['History', 'Architecture']
                }, {
                    id: 'VIS_002',
                    name: 'Sara',
                    country: 'Jordan',
                    interests: ['Culture', 'Photography']
                }, {
                    id: 'VIS_003',
                    name: 'Omar',
                    country: 'Palestine',
                    interests: ['History', 'Religion']
                }
            ]
        });

        await session.run(`
            UNWIND $sites AS site
            MERGE (s:HeritageSite {id: site.id})
            SET s.name = site.name,
                s.city = site.city,
                s.category = site.category,
                s.rating = site.rating
        `, {
            sites: [
                {
                    id: 'SITE_001',
                    name: 'Church of the Nativity',
                    city: 'Bethlehem',
                    category: 'Religious',
                    rating: 4.5
                }, {
                    id: 'SITE_002',
                    name: 'Ibrahimi Mosque',
                    city: 'Hebron',
                    category: 'Religious',
                    rating: 4.5
                }, {
                    id: 'SITE_003',
                    name: 'Hisham Palace',
                    city: 'Jericho',
                    category: 'Archaeological',
                    rating: 4.2
                }
            ]
        });

        await session.run(`
            UNWIND $guides AS guide
            MERGE (g:Guide {id: guide.id})
            SET g.name = guide.name,
                g.city = guide.city,
                g.languages = guide.languages,
                g.rating = guide.rating
        `, {
            guides: [
                {
                    id: 'GUIDE_001',
                    name: 'Khaled',
                    city: 'Bethlehem',
                    languages: ['Arabic', 'English'],
                    rating: 4.8
                }, {
                    id: 'GUIDE_002',
                    name: 'Mariam',
                    city: 'Jerusalem',
                    languages: ['Arabic', 'French'],
                    rating: 4.5
                }
            ]
        });

        await session.run(`
            UNWIND $guesthouses AS house
            MERGE (g:Guesthouse {id: house.id})
            SET g.name = house.name,
                g.city = house.city,
                g.price_per_night = house.price_per_night
        `, {
            guesthouses: [
                {
                    id: 'GUEST_001',
                    name: 'Bethlehem Heritage House',
                    city: 'Bethlehem',
                    price_per_night: 60
                }, {
                    id: 'GUEST_002',
                    name: 'Hebron Old City Guesthouse',
                    city: 'Hebron',
                    price_per_night: 45
                }
            ]
        });

        console.log('\n');
        console.log('all Graph Nodes created successfully');

        const result = await session.run(`MATCH (n) RETURN labels(n) AS type, count(n) AS total`);

        console.log('\n');
        console.log('Nodes Summary:');

        result.records.forEach(record => {
            console.log(record.get('type'),record.get('total').toNumber());
        });

        await session.close();
    } catch (error) {
        console.error('Neo4j Error:', error);
    } finally {
        await driver.close();
    }
}

run();
