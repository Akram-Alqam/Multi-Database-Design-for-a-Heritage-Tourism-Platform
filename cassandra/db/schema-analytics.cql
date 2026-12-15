-- cassandra/db/schema-analytics.cql
-- الجدولين الناقصين لتغطية متطلبات Analytics الأربعة

-- 1) متوسط التقييم لكل موقع ومرشد
--    counter عشان الزيادة تكون ذرّية عند كل مراجعة جديدة
--    entity_type partition key: 'site' أو 'guide'
--    entity_id clustering key: S001 أو G001
CREATE TABLE IF NOT EXISTS heritage_tourism.rating_summary_by_entity (
    entity_type  text,
    entity_id    text,
    rating_sum   counter,
    rating_count counter,
    PRIMARY KEY (entity_type, entity_id)
);

-- 2) المدة بين الحجز والزيارة
--    جدول عادي مش counter، لأننا بدنا الصفوف نفسها مش مجموع فقط
--    partition key = (site_id, booking_month) يمنع الـ partition تكبر بلا حدود
CREATE TABLE IF NOT EXISTS heritage_tourism.lead_time_by_site_month (
    site_id        text,
    booking_month  text,
    booking_id     text,
    visitor_id     text,
    lead_time_days int,
    PRIMARY KEY ((site_id, booking_month), booking_id)
);
