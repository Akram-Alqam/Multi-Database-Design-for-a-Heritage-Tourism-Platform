import { driver, database } from "./neo4j.js";

function validateId(value, fieldName) {
    if (typeof value !== "string" || !value.trim()) {
        throw new TypeError(`${fieldName} must be a non-empty string`);
    }
}

export async function linkGuideToSite(guideId, siteId) {
    validateId(guideId, "guide_id");
    validateId(siteId, "site_id");
    const session = driver.session({ database });
    try {
        return await session.executeWrite(async (tx) => {
            const result = await tx.run(`
                MATCH (g:Guide {guide_id: $guide_id})
                MATCH (s:Site {site_id: $site_id})
                MERGE (g)-[:COVERS]->(s)
                RETURN g.guide_id, s.site_id
            `, { guide_id: guideId, site_id: siteId });
            if (!result.records.length) {
                throw new Error("Guide or Site does not exist");
            }
            return {success: true, guide_id: guideId, site_id: siteId};});
    } finally {
        await session.close();
    }
}

export async function setVisitorInterests(visitorId, interestKeys) {
    validateId(visitorId, "visitor_id");
    if (!Array.isArray(interestKeys)) {
        throw new TypeError("interestKeys must be an array");
    }
    const normalizedKeys = [...new Set(interestKeys.map(key => {
        if (typeof key !== "string" || !key.trim()) {
            throw new TypeError("Every interest must be a non-empty string");
        }
        return key.trim().toLowerCase();
    }))];
    const session = driver.session({ database });
    try {
        return await session.executeWrite(async (tx) => {
            const result = await tx.run(`
                MATCH (v:Visitor {visitor_id: $visitor_id})
                RETURN v
            `, { visitor_id: visitorId });
            if (!result.records.length) {
                throw new Error("Visitor not found");
            }
            await tx.run(`
                MATCH (v:Visitor {visitor_id: $visitor_id})
                OPTIONAL MATCH (v)-[r:HAS_INTEREST]->(:Interest)
                DELETE r
            `, { visitor_id: visitorId });
            if (normalizedKeys.length) {
                await tx.run(`
                    MATCH (v:Visitor {visitor_id: $visitor_id})
                    UNWIND $interest_keys AS interest_key
                    MERGE (i:Interest {interest_key: interest_key})
                    MERGE (v)-[:HAS_INTEREST]->(i)
                `, { visitor_id: visitorId, interest_keys: normalizedKeys });
            }
            return {success: true, visitor_id: visitorId, interest_keys: normalizedKeys};});
    } finally {
        await session.close();
    }
}

export async function unlinkGuideFromSite(guideId, siteId) {
    validateId(guideId, "guide_id");
    validateId(siteId, "site_id");
    const session = driver.session({ database });
    try {
        return await session.executeWrite(async (tx) => {
            const result = await tx.run(`
                MATCH (g:Guide {guide_id: $guide_id})
                MATCH (s:Site {site_id: $site_id})
                OPTIONAL MATCH (g)-[r:COVERS]->(s)
                WITH collect(r) AS relationships
                FOREACH (r IN relationships | DELETE r)
                RETURN size(relationships) AS deleted_count
            `, { guide_id: guideId, site_id: siteId });
            if (!result.records.length) {
                throw new Error("Guide or Site does not exist");
            }
            return { success: true, deleted_count: result.records[0].get("deleted_count").toNumber()};});
    } finally {
        await session.close();
    }
}
