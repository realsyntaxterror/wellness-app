CREATE TABLE google_calendar_connections (
    owner_id BIGINT PRIMARY KEY,
    calendar_id VARCHAR(1024) NOT NULL UNIQUE,
    refresh_token TEXT NOT NULL,
    namespace VARCHAR(32) NOT NULL
);
-- owner_id=0 is the business calendar; other owners are application user IDs.
CREATE TABLE google_calendar_events (
    item_id BIGINT NOT NULL REFERENCES booking_items(id),
    owner_id BIGINT NOT NULL REFERENCES google_calendar_connections(owner_id),
    event_id VARCHAR(128) NOT NULL,
    PRIMARY KEY (item_id, owner_id)
);
CREATE TABLE google_calendar_jobs (
    item_id BIGINT PRIMARY KEY REFERENCES booking_items(id),
    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt TIMESTAMPTZ NOT NULL DEFAULT now()
);
