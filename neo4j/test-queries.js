import { driver } from "./src/neo4j.js";

import {
    getNearbySites,
    getGuidesForSite,
    getSimilarVisitors,
    getRecommendedSitesForVisitor
} from "./src/queries.js";

try {
    console.log("\nNEARBY SITES");
    console.log(await getNearbySites("S002"));

    console.log("\nGUIDES FOR SITE");
    console.log(await getGuidesForSite("S002"));

    console.log("\nSIMILAR VISITORS");
    console.log(JSON.stringify(await getSimilarVisitors("V001"), null, 2));

    console.log("\nRECOMMENDED SITES");
    console.log(JSON.stringify(await getRecommendedSitesForVisitor("V001"), null, 2));
} catch (error) {
    console.error("Query Error:", error.message);
    process.exitCode = 1;
} finally {
    await driver.close();
}