import { driver } from "./src/neo4j.js";
import { seedHeritageData } from "./src/seed.js";

try {
    await seedHeritageData();
    console.log("All nodes and relationships are ready");
} catch (error) {
    console.error("Seeding Error:", error.message);
    process.exitCode = 1;
} finally {
    await driver.close();
}