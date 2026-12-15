CREATE KEYSPACE IF NOT EXISTS heritage_tourism
WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1};

CREATE TABLE IF NOT EXISTS heritage_tourism.visit_deduplication (
    site_id text,
    visit_date date,
    visitor_id text,
    event_id uuid,
    visit_time timestamp,
    PRIMARY KEY ((site_id, visit_date), visitor_id)
);

CREATE TABLE IF NOT EXISTS heritage_tourism.visits_by_site_month (
    site_id text,
    visit_month text,
    visit_time timestamp,
    event_id uuid,
    visitor_id text,
    PRIMARY KEY ((site_id, visit_month), visit_time, event_id)
) WITH CLUSTERING ORDER BY (visit_time DESC, event_id ASC);

CREATE TABLE IF NOT EXISTS heritage_tourism.site_visits_by_month (
    visit_month text,
    site_id text,
    visit_count counter,
    PRIMARY KEY (visit_month, site_id)
);

CREATE TABLE IF NOT EXISTS heritage_tourism.daily_visits_by_month (
    visit_month text,
    visit_date date,
    visit_count counter,
    PRIMARY KEY (visit_month, visit_date)
);

CREATE TABLE IF NOT EXISTS heritage_tourism.monthly_visits_by_year (
    visit_year int,
    visit_month int,
    total_visits counter,
    PRIMARY KEY (visit_year, visit_month)
);