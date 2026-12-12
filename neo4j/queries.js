const { connectNeo4j, driver } = require('../config/neo4j');

async function run() {
    try {
        await connectNeo4j();
        const session = driver.session();

        const visitedSites = await session.run(`
            MATCH (v:Visitor)-[:VISITED]->(s:HeritageSite)
            RETURN v.name AS visitor, collect(s.name) AS sites
        `);
        console.log('\n');
    
        console.log('1. Sites Visited by Visitors:');
        visitedSites.records.forEach(record => {
            console.log(record.get('visitor'),'=>',record.get('sites'));
        });

        const siteGuides = await session.run(`
            MATCH (g:Guide)-[:GUIDES]->(s:HeritageSite)
            RETURN s.name AS site, collect(g.name) AS guides
        `);
        console.log('\n');
        
        console.log('2. Guides for Heritage Sites:');
        siteGuides.records.forEach(record => {
            console.log(record.get('site'),'=>', record.get('guides'));
        });

        const bethlehemSites = await session.run(`
            MATCH (s:HeritageSite)-[:LOCATED_IN]->(c:City {name: 'Bethlehem'})
            RETURN s.name AS site
        `);
        console.log('\n');
        
        console.log('3. Heritage Sites in Bethlehem:');
        bethlehemSites.records.forEach(record => {
            console.log(record.get('site'));
        });

        const recommendations = await session.run(`
            MATCH (target:Visitor {id: 'VIS_001'})
            MATCH (other:Visitor)-[:VISITED]->(site:HeritageSite)
            WHERE other.id <> target.id
              AND any(interest IN target.interests
                      WHERE interest IN other.interests)
            RETURN DISTINCT site.name AS recommendation
        `);
        console.log('\n');
        console.log('4. Recommendations for Akram:');

        recommendations.records.forEach(record => {
            console.log(record.get('recommendation'));
        });

        const guesthouses = await session.run(`
            MATCH (g:Guesthouse)-[:LOCATED_IN]->(c:City)
            RETURN g.name AS guesthouse, c.name AS city
        `);
        console.log('\n');
       
        console.log('5. Guesthouses by City:'); 
        guesthouses.records.forEach(record => {
            console.log(record.get('guesthouse'),'=>',record.get('city'));
        });

        await session.close();
    } catch (error) {
        console.error('Neo4j Error:', error);
    } finally {
        await driver.close();
    }
}

run();
