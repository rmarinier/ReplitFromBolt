/*
  # Create user_insights table for storing user profile data

  1. New Tables
    - `user_insights`
      - `id` (uuid, primary key)
      - `user_id` (text, unique, references user identifier)
      - `summary` (text, AI-generated summary of user interactions)
      - `interests` (text[], array of user interests)
      - `needs` (text[], array of identified user needs)
      - `technical_level` (text, beginner/intermediate/advanced)
      - `suggested_products` (jsonb, products with confidence scores)
      - `persona_type` (text, detected persona if any)
      - `persona_confidence` (integer, confidence level for persona detection)
      - `last_conversation_count` (integer, number of conversations when insights were generated)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `user_insights` table
    - Add policies for public access (read/write)

  3. Indexes
    - Index on user_id for fast lookups
    - Index on updated_at for freshness queries
    - Index on persona_type for filtering
*/

-- Create user_insights table
CREATE TABLE IF NOT EXISTS user_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text UNIQUE NOT NULL,
  summary text,
  interests text[] DEFAULT '{}',
  needs text[] DEFAULT '{}',
  technical_level text DEFAULT 'intermediate' CHECK (technical_level IN ('beginner', 'intermediate', 'advanced')),
  suggested_products jsonb DEFAULT '[]',
  persona_type text,
  persona_confidence integer DEFAULT 0 CHECK (persona_confidence >= 0 AND persona_confidence <= 100),
  last_conversation_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE user_insights ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Allow public read access to user insights"
  ON user_insights
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public write access to user insights"
  ON user_insights
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to user insights"
  ON user_insights
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Allow public delete access to user insights"
  ON user_insights
  FOR DELETE
  TO public
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_insights_user_id ON user_insights (user_id);
CREATE INDEX IF NOT EXISTS idx_user_insights_updated_at ON user_insights (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_insights_persona_type ON user_insights (persona_type);
CREATE INDEX IF NOT EXISTS idx_user_insights_technical_level ON user_insights (technical_level);

-- Create trigger to automatically update updated_at
CREATE OR REPLACE FUNCTION update_user_insights_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_insights_updated_at
  BEFORE UPDATE ON user_insights
  FOR EACH ROW
  EXECUTE FUNCTION update_user_insights_updated_at();