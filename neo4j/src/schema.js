import { driver, database } from "./neo4j.js";

const constraints = [
    `CREATE CONSTRAINT visitor_id_unique IF NOT EXISTS FOR (v:Visitor) REQUIRE v.visitor_id IS UNIQUE`,
    `CREATE CONSTRAINT guide_id_unique IF NOT EXISTS FOR (g:Guide) REQUIRE g.guide_id IS UNIQUE`,
    `CREATE CONSTRAINT site_id_unique IF NOT EXISTS FOR (s:Site) REQUIRE s.site_id IS UNIQUE`,
    `CREATE CONSTRAINT city_id_unique IF NOT EXISTS FOR (c:City) REQUIRE c.city_id IS UNIQUE`,
    `CREATE CONSTRAINT guesthouse_id_unique IF NOT EXISTS FOR (g:Guesthouse) REQUIRE g.guesthouse_id IS UNIQUE`,
    `CREATE CONSTRAINT interest_key_unique IF NOT EXISTS FOR (i:Interest) REQUIRE i.interest_key IS UNIQUE`,
    `CREATE CONSTRAINT visit_booking_id_unique IF NOT EXISTS FOR (v:Visit) REQUIRE v.booking_id IS UNIQUE`
];

export async function createSchema() {
    const session = driver.session({ database });

    try {
        for (const query of constraints) {
            await session.run(query);
        }

        const result = await session.run("SHOW CONSTRAINTS");
        return result.records.map(record => record.get("name"));
    } finally {
        await session.close();
    }
}
