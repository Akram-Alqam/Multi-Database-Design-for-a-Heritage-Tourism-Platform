import neo4j from "neo4j-driver";
import { driver, database } from "./neo4j.js";

function validateId(value, fieldName) {
    if (typeof value !== "string" || !value.trim()) {
        throw new TypeError(`${fieldName} must be a non-empty string`);
    }
}

async function runReadQuery(query, parameters = {}) {
    const session = driver.session({ database });

    try {
        return await session.executeRead(async tx => {
            const result = await tx.run(query, parameters);
            return result.records;
        });
    } finally {
        await session.close();
    }
}

export async function getNearbySites(siteId) {
    validateId(siteId, "site_id");

    const records = await runReadQuery(`
        MATCH (source:Site {site_id: $site_id})-[r:NEAR]-(nearby:Site)
        RETURN DISTINCT nearby.site_id AS site_id, r.distance_km AS distance_km
        ORDER BY distance_km, site_id
    `, { site_id: siteId });

    return records.map(record => ({
        site_id: record.get("site_id"),
        distance_km: record.get("distance_km")
    }));
}

export async function getGuidesForSite(siteId) {
    validateId(siteId, "site_id");

    const records = await runReadQuery(`
        MATCH (g:Guide)-[:COVERS]->(s:Site {site_id: $site_id})
        RETURN DISTINCT g.guide_id AS guide_id
        ORDER BY guide_id
    `, { site_id: siteId });

    return records.map(record => ({
        guide_id: record.get("guide_id")
    }));
}

export async function getSimilarVisitors(visitorId) {
    validateId(visitorId, "visitor_id");

    const records = await runReadQuery(`
        MATCH (target:Visitor {visitor_id: $visitor_id})-[:HAS_INTEREST]->(interest:Interest)<-[:HAS_INTEREST]-(other:Visitor)
        WHERE other.visitor_id <> target.visitor_id
        WITH other, collect(DISTINCT interest.interest_key) AS shared_interests
        OPTIONAL MATCH (other)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(site:Site)
        RETURN
            other.visitor_id AS visitor_id,
            shared_interests,
            collect(DISTINCT site.site_id) AS visited_site_ids,
            size(shared_interests) AS shared_interest_count
        ORDER BY shared_interest_count DESC, visitor_id
    `, { visitor_id: visitorId });

    return records.map(record => ({
        visitor_id: record.get("visitor_id"),
        shared_interests: record.get("shared_interests"),
        visited_site_ids: record.get("visited_site_ids"),
        shared_interest_count: record.get("shared_interest_count").toNumber()
    }));
}

export async function getRecommendedSitesForVisitor(visitorId, limit = 5) {
    validateId(visitorId, "visitor_id");

    if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
        throw new TypeError("limit must be an integer between 1 and 20.");
    }

    const records = await runReadQuery(`
        MATCH (target:Visitor {visitor_id: $visitor_id})-[:HAS_INTEREST]->(interest:Interest)<-[:HAS_INTEREST]-(other:Visitor)
        WHERE other <> target
        WITH target, other, count(DISTINCT interest) AS shared_interest_count
        MATCH (other)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(site:Site)
        WHERE NOT EXISTS {
            MATCH (target)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(site)
        }
        RETURN
            site.site_id AS site_id,
            count(DISTINCT other) AS visitors_who_visited,
            max(shared_interest_count) AS best_shared_interest_count
        ORDER BY best_shared_interest_count DESC, visitors_who_visited DESC, site_id
        LIMIT $limit
    `, {
        visitor_id: visitorId,
        limit: neo4j.int(limit)
    });

    return records.map(record => ({
        site_id: record.get("site_id"),
        visitors_who_visited: record.get("visitors_who_visited").toNumber(),
        best_shared_interest_count: record.get("best_shared_interest_count").toNumber()
    }));
}
