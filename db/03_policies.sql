-- Optional: lock the tables down so only the API (service role key) can read or write them.
-- RLS is enabled with no policies, so requests made with the anon key get no rows.
-- The service role key bypasses RLS, which is what the local Express API uses.

ALTER TABLE user_profile  ENABLE ROW LEVEL SECURITY;
ALTER TABLE category      ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_interest ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization  ENABLE ROW LEVEL SECURITY;
ALTER TABLE event         ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_event   ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvp          ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification  ENABLE ROW LEVEL SECURITY;
