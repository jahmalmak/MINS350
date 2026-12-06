-- Student Event App — Prototype 2 database schema (Supabase / PostgreSQL)
-- Table and column names follow the Analyst's Specification 2 data structures:
-- user_profile, category, user_interest, organization, event, saved_event, rsvp, notification.
-- Safe to re-run: drops the app tables first, then recreates them.

CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- gen_random_uuid()

DROP TABLE IF EXISTS notification  CASCADE;
DROP TABLE IF EXISTS rsvp          CASCADE;
DROP TABLE IF EXISTS saved_event   CASCADE;
DROP TABLE IF EXISTS event         CASCADE;
DROP TABLE IF EXISTS organization  CASCADE;
DROP TABLE IF EXISTS user_interest CASCADE;
DROP TABLE IF EXISTS category      CASCADE;
DROP TABLE IF EXISTS user_profile  CASCADE;

CREATE TABLE user_profile (
    user_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(120) NOT NULL CHECK (length(trim(name)) > 0),
    email       VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'student'
                CHECK (role IN ('student', 'organizer', 'admin')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT user_profile_email_format CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);
-- Unique Accounts: email is unique regardless of letter case.
CREATE UNIQUE INDEX user_profile_email_key ON user_profile (lower(email));

CREATE TABLE category (
    category_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_name  VARCHAR(50) NOT NULL UNIQUE,
    description    VARCHAR(255),
    is_active      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE user_interest (
    user_interest_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL REFERENCES user_profile (user_id) ON DELETE CASCADE,
    category_id       UUID NOT NULL REFERENCES category (category_id) ON DELETE CASCADE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT user_interest_unique UNIQUE (user_id, category_id)   -- No Duplicate Interests
);

CREATE TABLE organization (
    organization_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_name  VARCHAR(150) NOT NULL UNIQUE,
    description        TEXT,
    organization_type  VARCHAR(30) NOT NULL
                       CHECK (organization_type IN ('club', 'school_department', 'business', 'community')),
    contact_email      VARCHAR(255)
);

CREATE TABLE event (
    event_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_user_id   UUID NOT NULL REFERENCES user_profile (user_id),
    organization_id   UUID REFERENCES organization (organization_id) ON DELETE SET NULL,
    category_id       UUID NOT NULL REFERENCES category (category_id),
    event_name        VARCHAR(150) NOT NULL CHECK (length(trim(event_name)) > 0),
    description       TEXT NOT NULL CHECK (length(trim(description)) > 0),
    start_time        TIMESTAMPTZ NOT NULL,
    end_time          TIMESTAMPTZ NOT NULL,
    location_name     VARCHAR(150) NOT NULL,
    address           VARCHAR(255) NOT NULL,
    latitude          DECIMAL(9, 6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude         DECIMAL(9, 6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    CONSTRAINT event_valid_times CHECK (end_time > start_time)       -- Valid Event Times
);
CREATE INDEX idx_event_start    ON event (start_time);
CREATE INDEX idx_event_category ON event (category_id);
CREATE INDEX idx_event_creator  ON event (creator_user_id);

CREATE TABLE saved_event (
    saved_event_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES user_profile (user_id) ON DELETE CASCADE,
    event_id        UUID NOT NULL REFERENCES event (event_id) ON DELETE CASCADE,
    saved_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT saved_event_unique UNIQUE (user_id, event_id)          -- No Duplicate Saved Events
);

CREATE TABLE rsvp (
    rsvp_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES user_profile (user_id) ON DELETE CASCADE,
    event_id      UUID NOT NULL REFERENCES event (event_id) ON DELETE CASCADE,
    status        VARCHAR(20) NOT NULL DEFAULT 'going'
                  CHECK (status IN ('going', 'interested', 'not_going')),
    responded_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT rsvp_unique UNIQUE (user_id, event_id)                 -- No Duplicate RSVPs
);

CREATE TABLE notification (
    notification_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            UUID NOT NULL REFERENCES user_profile (user_id) ON DELETE CASCADE,
    event_id           UUID REFERENCES event (event_id) ON DELETE CASCADE,
    notification_type  VARCHAR(30) NOT NULL
                       CHECK (notification_type IN ('event_reminder', 'saved_event_reminder', 'nearby_event_alert')),
    message            VARCHAR(500) NOT NULL,
    is_read            BOOLEAN NOT NULL DEFAULT FALSE,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notification_user ON notification (user_id, created_at DESC);

-- Newer Supabase projects don't grant API roles access to new tables. The Express API uses service_role only.
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  user_profile, category, user_interest, organization, event, saved_event, rsvp, notification
TO service_role;
