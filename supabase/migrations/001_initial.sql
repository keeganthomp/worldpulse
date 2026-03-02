-- Pulse history table for tracking score over time
CREATE TABLE IF NOT EXISTS pulse_history (
    id BIGSERIAL PRIMARY KEY,
    score NUMERIC(4, 1) NOT NULL,
    level TEXT NOT NULL,
    color TEXT NOT NULL,
    market_count INTEGER NOT NULL DEFAULT 0,
    categories JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for time-series queries
CREATE INDEX idx_pulse_history_created_at ON pulse_history (created_at DESC);

-- Index for score-based queries
CREATE INDEX idx_pulse_history_score ON pulse_history (score);

-- Enable Row Level Security
ALTER TABLE pulse_history ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read" ON pulse_history
    FOR SELECT USING (true);

-- Allow service role to insert
CREATE POLICY "Allow service insert" ON pulse_history
    FOR INSERT WITH CHECK (true);
