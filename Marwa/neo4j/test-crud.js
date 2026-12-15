import { driver } from "./src/neo4j.js";

import {
    linkGuideToSite,
    setVisitorInterests,
    unlinkGuideFromSite
} from "./src/graphOperations.js";

import { getGuidesForSite } from "./src/queries.js";

try {
    console.log('\n');
    console.log("CREATE RELATIONSHIP");
    console.log(await linkGuideToSite("G001", "S003"));
    console.log('\n');
    console.log("READ GUIDES");
    console.log(await getGuidesForSite("S003"));
    console.log('\n');
    console.log("UPDATE VISITOR INTERESTS");
    console.log(await setVisitorInterests("V001", ["history", "heritage", "culture"]));
    console.log('\n');
    console.log("DELETE RELATIONSHIP");
    console.log(await unlinkGuideFromSite("G001", "S003"));
    console.log('\n');
    console.log("VERIFY DELETION");
    console.log(await getGuidesForSite("S003"));
} catch (error) {
    console.error("CRUD Error:", error.message);
    process.exitCode = 1;
} finally {
    await driver.close();
}