import { driver } from "./src/neo4j.js";
import {getNearbySites, getGuidesForSite, getSimilarVisitors, getRecommendedSitesForVisitor} from "./src/queries.js";
try {
    console.log('\n');
    console.log("NEARBY SITES");
    console.log(await getNearbySites("SITE-001"));
    console.log('\n');
    console.log("GUIDES FOR SITE");
    console.log(await getGuidesForSite("SITE-001"));
    console.log('\n');
    console.log("SIMILAR VISITORS");
    console.log(JSON.stringify(await getSimilarVisitors("VIS-001"), null, 2));
    console.log('\n');
    console.log("RECOMMENDED SITES");
    console.log(JSON.stringify(await getRecommendedSitesForVisitor("VIS-001"), null, 2));
} catch (error) {
    console.error("Query Error:", error.message);
    process.exitCode = 1;
} finally {
    await driver.close();
}
