-- Run this in the Supabase SQL editor to set up all tables

-- Providers
CREATE TABLE providers (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  country       TEXT NOT NULL,
  currency      TEXT NOT NULL,
  slot_minutes  INT  NOT NULL DEFAULT 30,
  tariff_type   TEXT NOT NULL DEFAULT 'agile'
                  CHECK (tariff_type IN ('agile', 'day-night', 'day-night-peak')),
  tariff_config JSONB,        -- null for agile; FixedTariffConfig JSON for fixed tariffs
  active        BOOLEAN NOT NULL DEFAULT true
);

INSERT INTO providers (id, name, country, currency, slot_minutes, tariff_type, tariff_config) VALUES
  ('octopus-agile-london', 'Octopus Agile (London)', 'GB', 'GBP', 30, 'agile', NULL),
  ('esb-nightsaver-ie', 'ESB NightSaver (Ireland)', 'IE', 'EUR', 30, 'day-night',
    '{"tariffType":"day-night","bands":[{"name":"night","ratePerKwh":0.1339,"startHour":23,"endHour":8},{"name":"day","ratePerKwh":0.3557,"startHour":8,"endHour":23}]}'),
  ('energia-night-boost-ie', 'Energia Night Boost (Ireland)', 'IE', 'EUR', 30, 'day-night',
    '{"tariffType":"day-night","bands":[{"name":"night","ratePerKwh":0.0997,"startHour":0,"endHour":9},{"name":"day","ratePerKwh":0.3441,"startHour":9,"endHour":0}]}'),
  ('sse-airtricity-night-ie', 'SSE Airtricity Night Boost (Ireland)', 'IE', 'EUR', 30, 'day-night',
    '{"tariffType":"day-night","bands":[{"name":"night","ratePerKwh":0.1289,"startHour":23,"endHour":8},{"name":"day","ratePerKwh":0.3580,"startHour":8,"endHour":23}]}'),
  ('octopus-go-uk', 'Octopus Go (UK)', 'GB', 'GBP', 30, 'day-night',
    '{"tariffType":"day-night","bands":[{"name":"night","ratePerKwh":0.0750,"startHour":0,"endHour":6},{"name":"day","ratePerKwh":0.2450,"startHour":6,"endHour":0}]}');

-- NOTE: Rates are illustrative based on publicly available tariff information
-- and should be verified with each provider before use.

-- Price slots
CREATE TABLE price_slots (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id     TEXT NOT NULL REFERENCES providers(id),
  interval_start  TIMESTAMPTZ NOT NULL,
  interval_end    TIMESTAMPTZ NOT NULL,
  price_per_kwh   NUMERIC(10,6) NOT NULL,
  fetched_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (provider_id, interval_start)
);

CREATE INDEX idx_price_slots_provider_start ON price_slots (provider_id, interval_start);

-- Ingestion log
CREATE TABLE ingestion_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id     TEXT NOT NULL REFERENCES providers(id),
  run_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  slots_inserted  INT NOT NULL DEFAULT 0,
  slots_skipped   INT NOT NULL DEFAULT 0,
  status          TEXT NOT NULL CHECK (status IN ('success', 'error')),
  error_message   TEXT
);

-- Sessions (anonymous visitors)
CREATE TABLE sessions (
  id                  TEXT PRIMARY KEY,
  first_seen          TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen           TIMESTAMPTZ NOT NULL DEFAULT now(),
  calculation_count   INT NOT NULL DEFAULT 0,
  ip_address          TEXT,
  country             TEXT,
  consent_given       BOOLEAN NOT NULL DEFAULT false,
  consent_at          TIMESTAMPTZ
);

-- Calculation events
CREATE TABLE calculation_events (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id            TEXT NOT NULL REFERENCES sessions(id),
  ip_address            TEXT,
  country               TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  providers_selected    TEXT[] NOT NULL,
  date_range_from       DATE,
  date_range_to         DATE,
  file_type             TEXT,
  row_count             INT,
  flat_rate_entered     NUMERIC,
  battery_used          BOOLEAN NOT NULL DEFAULT false,
  battery_capacity_kwh  NUMERIC,
  discharge_strategy    TEXT,
  charge_strategy       TEXT,
  raw_data              JSONB
);

-- Function to increment calculation count on session
CREATE OR REPLACE FUNCTION increment_calculation_count(session_id_input TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE sessions
  SET calculation_count = calculation_count + 1,
      last_seen = now()
  WHERE id = session_id_input;
END;
$$ LANGUAGE plpgsql;

-- Row Level Security
ALTER TABLE providers          ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_slots        ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingestion_log      ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions           ENABLE ROW LEVEL SECURITY;
ALTER TABLE calculation_events ENABLE ROW LEVEL SECURITY;

-- Public read on providers and price_slots only
CREATE POLICY "public_read_providers"   ON providers   FOR SELECT USING (true);
CREATE POLICY "public_read_price_slots" ON price_slots FOR SELECT USING (true);

-- All other tables: service role only (no anon access)
