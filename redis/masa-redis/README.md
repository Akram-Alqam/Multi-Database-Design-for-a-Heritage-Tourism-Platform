# Heritage Tourism Platform - Redis

## Implemented by
Masa Amro

## Database
Redis 7 - Key-Value Database

## Technologies
- Node.js
- JavaScript
- Docker
- Redis Node.js Client

## Features
- Session management
- CRUD operations
- Time To Live (TTL)
- Automatic session expiration
- Heritage site caching
- Tour listings caching
- Cache-aside pattern
- Cache invalidation
- Sets and Set Difference
- Sorted Sets and site popularity ranking
- Analytics caching
- Automated demo assertions

## Setup

    npm install

    docker run --name heritage-redis -p 127.0.0.1:6379:6379 -d redis:7

If the container already exists:

    docker start heritage-redis

## Test Redis

    docker exec heritage-redis redis-cli ping

## Run Demo

    node redis/redis_demo.js

## Project Structure

    config/redis.js
    redis/service.js
    redis/redis_demo.js

## Integration

The service exports reusable functions for integration
with MongoDB, Cassandra and the main application.

The getOrLoad function implements cache-aside using
a database loader callback.

The standalone demo uses simulated source data.
Actual database loaders must be supplied during
team integration.

## Design Trade-offs

Redis provides fast in-memory data access.
TTL and cache invalidation reduce stale cached data.
MongoDB and Cassandra remain the authoritative
sources for persistent business and analytics data.

Redis popularity rankings are derived data and should
be synchronized or rebuilt from authoritative visit events.
