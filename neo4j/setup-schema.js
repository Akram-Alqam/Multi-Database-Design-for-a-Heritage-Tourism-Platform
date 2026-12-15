import { driver } from "./src/neo4j.js";
import { createSchema } from "./src/schema.js";
try {
    const constraints = await createSchema();
    console.log("Database Schema Created Successfully");
    console.log('\n');
    console.log("Created Constraints:");
    constraints.forEach(name => {console.log(`- ${name}`);});
} catch (error) {
    console.error("Schema creation failed:", error.message);
    process.exitCode = 1;
} finally {
    await driver.close();
}