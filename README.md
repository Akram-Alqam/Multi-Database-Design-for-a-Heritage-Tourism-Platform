# Multi-Database Design for a Heritage Tourism Platform

A heritage tourism platform built on four NoSQL databases, each handling the
workload it fits best, joined by one integration layer.

## Team

| Member | Database | Part |
|---|---|---|
| Akram Alqam | Cassandra | Analytics |
| Maryam Ajarmah | MongoDB | Business data and REST API |
| Marwa | Neo4j | Relationships and recommendations |
| Masa Amro | Redis | Sessions and caching |

## Why four databases

| Database | Model | Stores | Reason |
|---|---|---|---|
| MongoDB | Document | Sites, Visitors, Guides, Bookings, Reviews, Cities, Guesthouses | Entities have different fields. A flexible schema fits better than sparse tables. |
| Neo4j | Graph | Proximity, guide coverage, interests, visits | Recommendations are traversals. A graph does in 3 hops what SQL does in 3 self-joins. |
| Cassandra | Wide-column | Visit events, counts, rating summaries, lead times | Analytics are write-heavy and read by key. Counters make concurrent increments atomic. |
| Redis | Key-value | Sessions, page cache, site ranking | Sub-millisecond reads with built-in TTL. |

## Architecture

```
                   integration/site-page.cjs
                              |
                        [ Redis ] cache
                         /         \
                   cache hit     cache miss
                   return page        |
                                      |
                  +----------+--------+--------+
                  |          |                 |
            [ MongoDB ]  [ Neo4j ]      [ Cassandra ]
            details      nearby          visit count
            reviews      guides          avg rating
                         also visited    lead time
                                      |
                           merge into one page
                                      |
                        cache in Redis, TTL 300s
```

All four run in Docker on `127.0.0.1`.

## Structure

```
shared/seed-data.js          one dataset for all four databases
MongoDB/                     collections, service layer, REST API
neo4j/                       graph model, queries, seeding
cassandra/                   schema, analytics, seeding
redis/                       sessions, cache, ranking
integration/site-page.cjs    the cross-database operation
```

## Setup

### 1. Containers

```bash
docker run -d --name heritage-mongo     -p 127.0.0.1:27017:27017 mongo:7
docker run -d --name heritage-redis     -p 127.0.0.1:6379:6379   redis:7
docker run -d --name heritage-cassandra -p 127.0.0.1:9042:9042   cassandra:4.1
docker run -d --name heritage-neo4j     -p 127.0.0.1:7474:7474 -p 127.0.0.1:7687:7687 \
    -e NEO4J_AUTH=neo4j/HeritagePass123 neo4j:5
```

Cassandra takes about a minute to accept connections. Check with `docker ps`.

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

### 3. Schema and data

```bash
node cassandra/scripts/setup-schema.js
node MongoDB/data/seed-shared.cjs
node neo4j/scripts/seed-graph.cjs
node cassandra/scripts/seed.js
node cassandra/scripts/seed-ratings.js
```

### 4. Run

```bash
node integration/site-page.cjs S002
node MongoDB/server.js
```

## Dataset

All four databases are seeded from `shared/seed-data.js`, so the IDs match
everywhere.

| Entity | Count | IDs |
|---|---|---|
| Cities | 4 | C001–C004 |
| Visitors | 8 | V001–V008 |
| Guides | 4 | G001–G004 |
| Sites | 6 | S001–S006 |
| Guesthouses | 3 | GH001–GH003 |
| Bookings | 21 | B001–B021 |
| Reviews | 11 | R001–R011 |

## Data model

### MongoDB

Seven collections keyed by business ID (`site_id`, not `_id`) so the same ID
works in all four databases. 11 indexes.

Complex query, average rating per site with the site name:

```js
[
  { $group: { _id: "$site_id", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  { $lookup: { from: "Sites", localField: "_id", foreignField: "site_id", as: "site" } },
  { $unwind: "$site" },
  { $sort: { avg: -1 } }
]
```

### Neo4j

```
(:Visitor)-[:HAS_INTEREST]->(:Interest)
(:Visitor)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(:Site)
(:Visit)-[:WITH_GUIDE]->(:Guide)
(:Guide)-[:COVERS]->(:Site)
(:Site)-[:LOCATED_IN]->(:City)
(:Site)-[:NEAR {distance_km}]->(:Site)
```

47 nodes, 91 relationships, 4 indexes.

Complex query, recommendations from visitors with shared interests:

```cypher
MATCH (v:Visitor)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(s:Site {site_id: $id})
MATCH (v)-[:HAS_INTEREST]->(:Interest)<-[:HAS_INTEREST]-(other:Visitor)
WHERE other.visitor_id <> v.visitor_id
MATCH (other)-[:MADE_VISIT]->(:Visit)-[:AT_SITE]->(rec:Site)
WHERE rec.site_id <> $id
RETURN DISTINCT rec.site_id, rec.name LIMIT 5
```

### Cassandra

Seven tables, one per question. Cassandra cannot filter on a non-key column,
so the query is decided before the table.

| Table | Answers | Type |
|---|---|---|
| `visit_deduplication` | one visit per visitor per site per day | raw |
| `visits_by_site_month` | visit log, newest first | raw |
| `site_visits_by_month` | most visited sites | counter |
| `daily_visits_by_month` | busiest days | counter |
| `monthly_visits_by_year` | seasonality | counter |
| `rating_summary_by_entity` | average rating per site and guide | counter |
| `lead_time_by_site_month` | booking to visit time | rows |

```cql
rating_summary_by_entity (
    entity_type text, entity_id text,
    rating_sum counter, rating_count counter,
    PRIMARY KEY (entity_type, entity_id))

lead_time_by_site_month (
    site_id text, booking_month text, booking_id text,
    visitor_id text, lead_time_days int,
    PRIMARY KEY ((site_id, booking_month), booking_id))
```

### Redis

```
session:<token>                hash, TTL 1800s
heritage:cache:sitepage:<id>   string, TTL 300s
heritage:ranking:sites         sorted set
```

Complex operation, live ranking with no sort on read:

```
ZINCRBY heritage:ranking:sites 1 S002
ZRANGE  heritage:ranking:sites 0 4 REV WITHSCORES
```

## CRUD

| Database | Create | Read | Update | Delete |
|---|---|---|---|---|
| MongoDB | `create()` | `getAll()`, `getById()` | `update()` | `remove()` |
| Neo4j | `MERGE` | `MATCH` | `SET` | `DETACH DELETE` |
| Cassandra | `INSERT`, counter batch | `SELECT` by key | counter increment | `DELETE`, `TRUNCATE` |
| Redis | `SET`, `SADD`, `ZADD` | `GET`, `ZRANGE` | `SET XX KEEPTTL` | `DEL`, TTL |

## Integration

`integration/site-page.cjs` builds one site page from all four databases.

1. Check Redis for the cached page.
2. Cache hit returns immediately, no other database touched.
3. Cache miss runs MongoDB, Neo4j and Cassandra in parallel.
4. Merge, then cache in Redis for 300 seconds.

```
First request    CACHE MISS    4 database calls    528 ms
Second request   CACHE HIT     0 database calls      2 ms
```

264 times faster, and the second request reaches no database.

If Cassandra fails the page still renders, with analytics marked unavailable.

## Design decisions

**Unified IDs.** Members started with different conventions, `S001` against
`SITE-001`. Nothing could be joined until all four were seeded from one file.
There is no foreign key across databases, so the seeding layer enforces it.

**TTL instead of cache invalidation.** A new review can take up to five
minutes to appear. Accepted, because invalidation would force every writer in
every database to know the cache key.

**Deduplication by primary key.** `visit_deduplication` is keyed by
`((site_id, visit_date), visitor_id)`, so a repeat write overwrites instead of
adding a row. This holds even with two app instances writing at once. Counter
tables cannot do this, which is why raw events are stored separately.

**Counters where the value is an aggregate.** A counter increment is atomic on
the server. A plain `int` needs read-modify-write and loses updates.
`lead_time_by_site_month` is not a counter, because the individual rows are
needed, not only the sum.

**Duplication on purpose.** Ratings live in MongoDB as the source of truth and
in Cassandra as an aggregate. Cassandra answers in one partition read what
MongoDB needs a pipeline for.

**Bidirectional NEAR.** The data listed proximity one way, so nearby-site
results differed depending on which site was opened. The seed creates both
directions.

**Local Docker instead of Atlas.** Atlas failed with a TLS error on one
machine, and a local container also removes any network dependency during the
demo.

## Consistency and scaling

- **CAP.** Cassandra is AP, good for analytics where a stale count is
  harmless. MongoDB is CP, good for bookings. Consistency is chosen per
  workload.
- **Partitioning.** Cassandra keys include a month, so partitions stay
  bounded. `site_id` alone would grow forever.
- **Replication.** `SimpleStrategy` factor 1 for one node. Production would
  use `NetworkTopologyStrategy` factor 3 with quorum.
- **Indexing.** MongoDB 11 indexes, Neo4j 4 on the ID properties. Cassandra
  needs none, every table is already keyed by its question.
- **Scaling.** Cassandra and Redis add nodes. MongoDB shards on `city_id`.
  Neo4j uses read replicas, since graphs do not partition cleanly.

## Limitations

- No transaction across databases. MongoDB and Cassandra can briefly disagree.
- Cache lag of up to five minutes.
- Single node. Replication is designed, not demonstrated.
- Command line interface. The specification allows a command line interface or
  a minimal web app.

## Repository

https://github.com/Akram-Alqam/Multi-Database-Design-for-a-Heritage-Tourism-Platform
