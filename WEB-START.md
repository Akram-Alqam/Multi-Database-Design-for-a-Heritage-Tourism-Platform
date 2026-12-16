# Discover Palestine — Web extension

Separate copy of the team project. New responsive web interface uses the existing four-database integration. Original architectural illustration instead of unavailable site photos.

## Preview (no Docker or npm install needed)
From the project root: `node web/server.cjs --preview`
Open http://localhost:3001. Preview reads the team's shared seed data, not live database results. Stop with Ctrl+C.

## Live mode
Start Docker Desktop and check `docker ps -a`. Start the existing team containers, using the original README if a container is missing. From the root, run `npm ci`. Set NEO4J_PASSWORD in your terminal if your existing Neo4j container uses a different password from the local demo default. Never commit credentials.

If the team databases are already seeded, do not reseed. Run `node cassandra/scripts/setup-schema.js` (without --reset) to ensure all seven tables exist. For a NEW, empty demo database only, follow the original README seed steps. MongoDB seed deletes existing collection contents and Cassandra rating seed increments counters again, so do not repeat blindly.

Run `node integration/site-page.cjs S002` to verify CLI integration, then `node web/server.cjs` and open http://localhost:3001. Select Church of the Nativity, click Clear cache & request, then Repeat request. Observe actual CACHE MISS / CACHE HIT and server operation duration. The clear button deletes only the selected sitepage key. TTL 300s.

## Changes
- Added web/server.cjs, web/public/index.html, styles.css, app.js. No new npm dependencies.
- integration/site-page.cjs exports existing integration functions; CLI still works when invoked directly. Cassandra failures marked; incomplete results not newly cached.
- cassandra/scripts/setup-schema.js now loads the missing analytics schema as well as the original schema.

## Limitations
Local read-only academic prototype (except explicit per-site cache clear), not a public production service. Booking creation, login, maps, AI agent and authentic photographs are not yet implemented. Analytics period is December 2026. Existing old redis/cassandra_cache.js and redis/redis_demo.js reference missing root config paths; retained and not used by the web app. Masa's separate Redis service remains unchanged. Site-page cache uses TTL; standalone Redis service also supports invalidation. Original CLI database-call count counts operation groups, not individual database queries.
