import { driver, database } from "./neo4j.js";

const data = {
    cities: [
        { city_id: "CITY-001" },
        { city_id: "CITY-002" }
    ],
    sites: [
        { site_id: "SITE-001", city_id: "CITY-001" },
        { site_id: "SITE-002", city_id: "CITY-001" },
        { site_id: "SITE-003", city_id: "CITY-002" }
    ],
    visitors: [
        { visitor_id: "VIS-001", interest_keys: ["archaeology", "heritage"] },
        { visitor_id: "VIS-002", interest_keys: ["archaeology", "heritage"] },
        { visitor_id: "VIS-003", interest_keys: ["heritage", "architecture"] }
    ],
    guides: [
        { guide_id: "GUIDE-001" },
        { guide_id: "GUIDE-002" }
    ],
    guesthouses: [
        { guesthouse_id: "GUESTHOUSE-001", city_id: "CITY-002" }
    ],
    guideCoverage: [
        { guide_id: "GUIDE-001", site_id: "SITE-001" },
        { guide_id: "GUIDE-001", site_id: "SITE-002" },
        { guide_id: "GUIDE-002", site_id: "SITE-003" }
    ],
    nearbySites: [
        { site_id_1: "SITE-001", site_id_2: "SITE-002", distance_km: 2.0 }
    ],
    visits: [
        {
            booking_id: "BOOK-001",
            visitor_id: "VIS-001",
            guide_id: "GUIDE-001",
            site_ids: ["SITE-001"],
            visit_date: "2026-11-15"
        },
        {
            booking_id: "BOOK-002",
            visitor_id: "VIS-002",
            guide_id: "GUIDE-001",
            site_ids: ["SITE-001", "SITE-002"],
            visit_date: "2026-11-20"
        },
        {
            booking_id: "BOOK-003",
            visitor_id: "VIS-003",
            guide_id: "GUIDE-002",
            site_ids: ["SITE-003"],
            visit_date: "2026-11-25"
        }
    ]
};

export async function seedHeritageData() {
    const session = driver.session({ database });

    try {
        await session.executeWrite(async tx => {
            await tx.run(`
                UNWIND $rows AS row
                MERGE (:City {city_id: row.city_id})
            `, { rows: data.cities });

            await tx.run(`
                UNWIND $rows AS row
                MERGE (:Site {site_id: row.site_id})
            `, { rows: data.sites });

            await tx.run(`
                UNWIND $rows AS row
                MERGE (:Visitor {visitor_id: row.visitor_id})
            `, { rows: data.visitors });

            await tx.run(`
                UNWIND $rows AS row
                MERGE (:Guide {guide_id: row.guide_id})
            `, { rows: data.guides });

            await tx.run(`
                UNWIND $rows AS row
                MERGE (:Guesthouse {guesthouse_id: row.guesthouse_id})
            `, { rows: data.guesthouses });

            const interestKeys = [...new Set(data.visitors.flatMap(v => v.interest_keys))];

            await tx.run(`
                UNWIND $keys AS key
                MERGE (:Interest {interest_key: key})
            `, { keys: interestKeys });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (s:Site {site_id: row.site_id})
                MATCH (c:City {city_id: row.city_id})
                MERGE (s)-[:LOCATED_IN]->(c)
            `, { rows: data.sites });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (g:Guesthouse {guesthouse_id: row.guesthouse_id})
                MATCH (c:City {city_id: row.city_id})
                MERGE (g)-[:LOCATED_IN]->(c)
            `, { rows: data.guesthouses });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (v:Visitor {visitor_id: row.visitor_id})
                UNWIND row.interest_keys AS key
                MATCH (i:Interest {interest_key: key})
                MERGE (v)-[:HAS_INTEREST]->(i)
            `, { rows: data.visitors });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (g:Guide {guide_id: row.guide_id})
                MATCH (s:Site {site_id: row.site_id})
                MERGE (g)-[:COVERS]->(s)
            `, { rows: data.guideCoverage });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (s1:Site {site_id: row.site_id_1})
                MATCH (s2:Site {site_id: row.site_id_2})
                MERGE (s1)-[r:NEAR]->(s2)
                SET r.distance_km = row.distance_km
            `, { rows: data.nearbySites });

            await tx.run(`
                UNWIND $rows AS row
                MATCH (v:Visitor {visitor_id: row.visitor_id})
                MATCH (g:Guide {guide_id: row.guide_id})
                MERGE (visit:Visit {booking_id: row.booking_id})
                SET visit.visit_date = row.visit_date
                MERGE (v)-[:MADE_VISIT]->(visit)
                MERGE (visit)-[:WITH_GUIDE]->(g)
                WITH visit, row
                UNWIND row.site_ids AS site_id
                MATCH (s:Site {site_id: site_id})
                MERGE (visit)-[:AT_SITE]->(s)
            `, { rows: data.visits });
        });

        console.log("Heritage Tourism Data Created Successfully");
    } finally {
        await session.close();
    }
}
