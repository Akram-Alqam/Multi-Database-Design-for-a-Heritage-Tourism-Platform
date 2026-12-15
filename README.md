# Multi-Database Design for a Heritage Tourism Platform

A polyglot persistence system for a Palestinian heritage tourism platform.
Four NoSQL databases, each chosen for the access pattern it handles best,
integrated into a single application layer.

---

## Team

| Member | Database | Responsibility |
|---|---|---|
| Akram Alqam | Cassandra | Analytics and time-series aggregation |
| Maryam Ajarmah | MongoDB | Core business data and REST API |
| Marwa | Neo4j | Relationships and recommendations |
| Masa Amro | Redis | Sessions and caching |

---

## Why four databases

A single database would force one data model onto four very different
access patterns. Each store below was selected for a workload the others
handle badly.

| Database | Model | Stores | Why this database |
|---|---|---|---|
| MongoDB | Document | Cities, Sites, Guides, Visitors, Guesthouses, Bookings, Reviews | Entities have varying fields (a site has `category`, a guesthouse has `price_per_night`). A flexible document schema avoids wide sparse tables. Aggregation pipelines answer reporting queries without a separate engine. |
| Neo4j | Graph | Site proximity, guide coverage, visitor interests, visit history | Recommendations are traversals, not joins. "Visitors who share my interests also visited X" is 3 hops. In a relational model this is 3 self-joins whose cost grows with depth; in a graph it is constant per hop. |
| Cassandra | Wide-column | Visit events, visit counts, rating summaries, booking lead times | Analytics are append-heavy and read by a known key. Cassandra writes without read-before-write and scales linearly by partition. Counter columns make concurrent increments atomic. |
| Redis | Key-value | Sessions, rendered page cache, site ranking | Sub-millisecond reads with native TTL. Session expiry is a database feature, not application code. Sorted sets maintain a live ranking without a sort on read. |

### Alternatives considered and rejected

- **PostgreSQL only** — would work, but recommendation queries become deep
  recursive joins, and session storage in a relational table needs a cleanup
  job that TTL gives for free.
- **MongoDB only** — `$graphLookup` can traverse, but performance degrades
  past two hops and there is no counter primitive for concurrent analytics.
- **Cassandra for business data** — rejected. Cassandra cannot query by a
  non-key column, so every new filter needs a new table. Site browsing needs
  ad-hoc filters.

---

## Architecture

```
                        integration/site-page.cjs
                                   |
              +--------------------+--------------------+
              |                    |                     |
         [ Redis ]           cache miss              cache hit
          cache check              |                 return page
                                   |
            +----------+-----------+-----------+
            |          |                       |
      [ MongoDB ]  [ Neo4j ]            [ Cassandra ]
      site details  nearby sites         visit counts
      top reviews   same city            average rating
                    guides               booking lead time
                    also visited
                                   |
                        merge into one page object
                                   |
                        write to Redis with TTL 300s
```

All four run as Docker containers bound to `127.0.0.1`.

---

## Project structure

```
project/
├── shared/
│   └── seed-data.js              single source of truth for all four databases
├── MongoDB/
│   ├── config/db.js
│   ├── services/tourismService.js
│   ├── data/seed-shared.cjs      reseeds from shared/seed-data.js
│   ├── server.js                 REST API
│   └── .env
├── neo4j/
│   ├── src/neo4j.js
│   ├── src/queries.js
│   ├── src/graphOperations.js
│   ├── scripts/seed-graph.cjs    reseeds from shared/seed-data.js
│   ├── test-queries.js
│   ├── test-crud.js
│   └── .env
├── cassandra/
│   ├── config/cassandra.js
│   ├── db/schema.cql
│   ├── db/schema-analytics.cql
│   ├── src/ratings.js
│   └── scripts/seed-ratings.js
├── redis/
│   ├── config/redis.js
│   ├── service.js
│   └── redis_demo.js
└── integration/
    └── site-page.cjs             the cross-database operation
```

---

## Setup from scratch

### 1. Start the containers

```bash
docker run -d --name heritage-mongo     -p 127.0.0.1:27017:27017 mongo:7
docker run -d --name heritage-redis     -p 127.0.0.1:6379:6379   redis:7
docker run -d --name heritage-neo4j     -p 127.0.0.1:7474:7474 -p 127.0.0.1:7687:7687 \
    -e NEO4J_AUTH=neo4j/HeritagePass123 neo4j:5
docker run -d --name heritage-cassandra -p 127.0.0.1:9042:9042   cassandra:4.1
```

Cassandra needs about 60 seconds before it accepts connections.

```bash
docker ps
```

All four must show `Up`.

### 2. Environment files

`MongoDB/.env`

```
MONGO_URI=mongodb://127.0.0.1:27017/HeritageTourismDB
PORT=5000
```

`neo4j/.env`

```
NEO4J_URI=bolt://127.0.0.1:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=HeritagePass123
NEO4J_DATABASE=neo4j
```

On Windows PowerShell, create these with `Set-Content -Encoding utf8`.
Using `>` writes UTF-16, which `dotenv` cannot parse.

### 3. Create the Cassandra schema

```bash
node cassandra/scripts/setup-schema.js
```

Or apply the CQL files directly:

```bash
docker cp cassandra/db/schema.cql           heritage-cassandra:/schema.cql
docker cp cassandra/db/schema-analytics.cql heritage-cassandra:/schema-analytics.cql
docker exec heritage-cassandra cqlsh -f /schema.cql
docker exec heritage-cassandra cqlsh -f /schema-analytics.cql
```

### 4. Seed all four databases

Order does not matter between databases, but all four read the same file,
so every store ends up with identical IDs.

```bash
node MongoDB/data/seed-shared.cjs
node neo4j/scripts/seed-graph.cjs
node cassandra/scripts/seed.js
node cassandra/scripts/seed-ratings.js
```

### 5. Run the integration

```bash
node integration/site-page.cjs S002
```

### 6. Run the REST API

```bash
node MongoDB/server.js
curl http://localhost:5000/api/Sites
curl http://localhost:5000/api/analytics/site-ratings
```

---

## Dataset

`shared/seed-data.js` is the single source of truth. Every database is
seeded from it, which is what makes the integration consistent.

| Entity | Count | ID range |
|---|---|---|
| Cities | 4 | C001 – C004 |
| Visitors | 8 | V001 – V008 |
| Guides | 4 | G001 – G004 |
| Sites | 6 | S001 – S006 |
| Guesthouses | 3 | GH001 – GH003 |
| Bookings | 21 | B001 – B021 |
| Reviews | 11 | R001 – R011 |

---

## Data model

### MongoDB — document

Seven collections, each keyed by a business ID rather than `_id` so the
same identifier works across all four databases.

```
Sites        { site_id, name, city_id, category, ... }
Reviews      { review_id, visitor_id, site_id, guide_id, rating, comment }
Bookings     { booking_id, visitor_id, site_id, booking_date, visit_date }
```

11 indexes, including compound indexes on the fields the API filters by.

**Complex query** — average rating per site with the site name attached:

```js
[
  { $group: { _id: "$site_id", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  { $lookup: { from: "Sites", localField: "_id", foreignField: "site_id", as: "site" } },
  { $unwind: "$site" },
  { $sort: { avg: -1 } }
]
```

### Neo4j — graph

```
(:Visitor)-[:HAS_INTEREST]->(:Interest)
(:Visitor)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(:Site)
(:Visit)-[:WITH_GUIDE]->(:Guide)
(:Guide)-[:COVERS]->(:Site)
(:Site)-[:LOCATED_IN]->(:City)
(:Site)-[:NEAR {distance_km}]->(:Site)
```

47 nodes, 91 relationships, 4 indexes.

**Complex query** — collaborative filtering in one traversal:

```cypher
MATCH (v:Visitor)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(s:Site {site_id: $id})
MATCH (v)-[:HAS_INTEREST]->(:Interest)<-[:HAS_INTEREST]-(other:Visitor)
WHERE other.visitor_id <> v.visitor_id
MATCH (other)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(rec:Site)
WHERE rec.site_id <> $id
RETURN DISTINCT rec.site_id, rec.name LIMIT 5
```

### Cassandra — wide-column

Seven tables, designed query-first: one table per question, denormalised.
Cassandra cannot filter on a non-key column, so the question has to be
decided before the table exists.

**Raw event tables**

```cql
visit_deduplication (
    site_id text, visit_date date, visitor_id text,
    event_id uuid, visit_time timestamp,
    PRIMARY KEY ((site_id, visit_date), visitor_id))

visits_by_site_month (
    site_id text, visit_month text, visit_time timestamp,
    event_id uuid, visitor_id text,
    PRIMARY KEY ((site_id, visit_month), visit_time, event_id))
    WITH CLUSTERING ORDER BY (visit_time DESC, event_id ASC)
```

**Counter aggregate tables**

```cql
site_visits_by_month (
    visit_month text, site_id text, visit_count counter,
    PRIMARY KEY (visit_month, site_id))

daily_visits_by_month (
    visit_month text, visit_date date, visit_count counter,
    PRIMARY KEY (visit_month, visit_date))

monthly_visits_by_year (
    visit_year int, visit_month int, total_visits counter,
    PRIMARY KEY (visit_year, visit_month))

rating_summary_by_entity (
    entity_type text, entity_id text,
    rating_sum counter, rating_count counter,
    PRIMARY KEY (entity_type, entity_id))
```

**Row-level table**

```cql
lead_time_by_site_month (
    site_id text, booking_month text, booking_id text,
    visitor_id text, lead_time_days int,
    PRIMARY KEY ((site_id, booking_month), booking_id))
```

The four analytics requirements map onto these tables directly:

| Analytic | Table |
|---|---|
| Most visited sites per month | `site_visits_by_month` |
| Busiest days | `daily_visits_by_month` |
| Average rating per site and guide | `rating_summary_by_entity` |
| Average booking-to-visit lead time | `lead_time_by_site_month` |

Partition keys include a month or a year so a partition cannot grow without
bound. A key of `site_id` alone would accumulate rows forever.

Counters are used wherever the value is an aggregate. A counter increment is
atomic on the server, so two visits recorded at the same instant cannot
overwrite each other. A plain `int` would require read-modify-write from the
application and lose updates under concurrency.

`lead_time_by_site_month` is deliberately **not** a counter table. The
average is needed, but so are the individual booking rows, and a counter
column cannot be read back as a list.

The average rating is computed in the application, not in CQL. Cassandra
cannot order by a computed column, so ranking by average is done after the
rows are read.

### Redis — key-value

```
session:<token>                   hash, TTL 1800s
heritage:cache:sitepage:<id>      string, TTL 300s
heritage:ranking:sites            sorted set
```

**Complex operation** — live ranking without sorting on read:

```
ZINCRBY heritage:ranking:sites 1 S002
ZRANGE  heritage:ranking:sites 0 4 REV WITHSCORES
```

`ZINCRBY` is atomic. A read-modify-write from the application would lose
updates under concurrency.

---

## CRUD coverage

| Database | Create | Read | Update | Delete |
|---|---|---|---|---|
| MongoDB | `create()` | `getAll()`, `getById()` | `update()` | `remove()` |
| Neo4j | `MERGE` node and relationship | parameterised `MATCH` | `SET` properties | `DETACH DELETE` |
| Cassandra | `INSERT`, counter batch | `SELECT` by partition key | counter increment | `DELETE`, `TRUNCATE` |
| Redis | `SET`, `SADD`, `ZADD` | `GET`, `SMEMBERS`, `ZRANGE` | `SET XX KEEPTTL` | `DEL`, TTL expiry |

---

## The integration

`integration/site-page.cjs` builds one site page from all four databases.

1. Check Redis for `heritage:cache:sitepage:<id>`.
2. On a hit, return immediately — zero other databases touched.
3. On a miss, run three sources in parallel with `Promise.all`:
   - MongoDB: site document, top three reviews by rating
   - Neo4j: nearby sites, same-city sites, guides, also-visited
   - Cassandra: visit count, average rating, average booking lead time
4. Merge into one object, write to Redis with a 300 second TTL.

### Measured result

```
First request    CACHE MISS    4 database calls    528 ms
Second request   CACHE HIT     0 database calls      2 ms
```

A 264x improvement, and the second request reaches no database at all.

Cassandra failures are caught and degrade gracefully: the page still
renders with analytics marked unavailable rather than failing entirely.

---

## Design decisions and trade-offs

**Unified IDs.** Each member started with a different convention — `S001`
versus `SITE-001`. Cross-database joins were impossible until all four were
seeded from `shared/seed-data.js`. This is the central lesson of polyglot
persistence: there is no foreign key constraint across databases, so the
identifier contract has to be enforced by the seeding layer.

**Cache invalidation versus TTL.** A 300 second TTL is used instead of
explicit invalidation on write. Trade-off: a review added now can take up
to five minutes to appear. Accepted because tourism content is read far
more than it is written, and explicit invalidation would require every
writer in every database to know the cache key format.

**Deduplicating visits at the table level.** `visit_deduplication` is keyed
by `((site_id, visit_date), visitor_id)`, so a second write for the same
visitor at the same site on the same day overwrites the first instead of
adding a row. Deduplication is enforced by the primary key rather than by
application logic, which means it holds even if two application instances
write concurrently. Counter tables have no such protection, which is exactly
why the raw-event layer exists separately from the aggregate layer.

**Denormalisation in Cassandra.** Rating data exists in both MongoDB
(source of truth) and Cassandra (aggregate). This is duplication by design:
Cassandra answers "average rating for S002" in one partition read, where
MongoDB needs a full aggregation pipeline.

**Bidirectional NEAR relationships.** The source data listed proximity one
way only, so `S002 -> S006` existed but not the reverse. The seed script
creates both directions, because physical proximity is symmetric and a
one-way edge made nearby-site queries return different results depending on
which site the user opened.

**Destructive reseed.** `seed-graph.cjs` runs `MATCH (n) DETACH DELETE n`
first. Without it, nodes under the old ID convention would coexist with the
new ones and queries would return both.

**Local Docker over MongoDB Atlas.** Atlas failed with a TLS handshake
error on one machine. Moving to a local container removed the failure and
also removed any network dependency during the live demonstration.

---

## Consistency and scaling

**CAP.** Cassandra is AP — it stays available during a partition and
converges afterwards, which suits analytics where a slightly stale count is
harmless. MongoDB in a replica set is CP — it prefers correctness, which
suits bookings. Mixing the two is intentional: consistency is chosen per
workload, not per system.

**Partitioning.** Cassandra partition keys include a month so a popular
site's partition stays bounded. A key of `site_id` alone would grow
forever and eventually exceed the recommended partition size.

**Replication.** `SimpleStrategy` with factor 1 is used for a single-node
development cluster. Production would use `NetworkTopologyStrategy` with
factor 3 and quorum reads and writes.

**Indexing.** MongoDB carries 11 indexes on the fields the API filters by.
Neo4j indexes the four ID properties used as traversal entry points.
Cassandra needs no secondary indexes because every table is keyed by the
question it answers.

**Scaling path.** Cassandra and Redis scale horizontally by adding nodes.
MongoDB scales by sharding on `city_id`. Neo4j scales by read replicas,
since graph traversal does not partition cleanly.

---

## Known limitations

- No cross-database transaction. A write that should touch MongoDB and
  Cassandra together can leave the two briefly out of step.
- The cache TTL means review counts can lag by up to five minutes.
- Single-node deployment. Replication and failover are configured in
  principle, not demonstrated.
- Interface is command line. The project specification allows a command
  line interface or a minimal web application; the command line path was
  chosen.

---

## Repository

https://github.com/Akram-Alqam/Multi-Database-Design-for-a-Heritage-Tourism-Platform
