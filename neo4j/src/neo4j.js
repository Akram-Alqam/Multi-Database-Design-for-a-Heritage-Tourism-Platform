import neo4j from "neo4j-driver";
import "dotenv/config";

const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USERNAME;
const PASSWORD = process.env.NEO4J_PASSWORD;

export const database = process.env.NEO4J_DATABASE || "neo4j";

if (!URI || !USER || !PASSWORD) {
    throw new Error("Missing Neo4j configuration");
}
export const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

export async function testConnection() {
    await driver.verifyConnectivity();
    const session = driver.session({ database });
    try {
        const result = await session.run("RETURN 'Neo4j Connected Successfully' AS message");
        return result.records[0].get("message");
    } finally {
        await session.close();
    }
}
