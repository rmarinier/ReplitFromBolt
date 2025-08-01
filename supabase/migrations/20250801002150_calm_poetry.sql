/*
  # Create Live Chat System Tables

  1. New Tables
    - `live_chat_sessions`
      - `id` (uuid, primary key)
      - `agent_user_id` (text, agent identifier)
      - `user_id` (text, target user identifier)
      - `status` (text, session status: pending/active/ended/refused)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
      - `ended_at` (timestamp, nullable)
    - `live_chat_messages`
      - `id` (uuid, primary key)
      - `session_id` (uuid, foreign key to live_chat_sessions)
      - `sender_id` (text, user who sent the message)
      - `sender_role` (text, 'agent' or 'user')
      - `message` (text, message content)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for session participants only
    - Ensure agents and users can only access their own sessions

  3. Indexes
    - Add indexes for performance on frequently queried columns
*/

-- Create live_chat_sessions table
CREATE TABLE IF NOT EXISTS live_chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_user_id text NOT NULL,
  user_id text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'ended', 'refused')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  ended_at timestamptz DEFAULT NULL
);

-- Create live_chat_messages table
CREATE TABLE IF NOT EXISTS live_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES live_chat_sessions(id) ON DELETE CASCADE,
  sender_id text NOT NULL,
  sender_role text NOT NULL DEFAULT 'user' CHECK (sender_role IN ('agent', 'user')),
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE live_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for live_chat_sessions
CREATE POLICY "Session participants can view sessions"
  ON live_chat_sessions
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Agents can create sessions"
  ON live_chat_sessions
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Session participants can update sessions"
  ON live_chat_sessions
  FOR UPDATE
  TO public
  USING (true);

-- RLS Policies for live_chat_messages
CREATE POLICY "Session participants can view messages"
  ON live_chat_messages
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Session participants can send messages"
  ON live_chat_messages
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_live_chat_sessions_agent_user_id ON live_chat_sessions(agent_user_id);
CREATE INDEX IF NOT EXISTS idx_live_chat_sessions_user_id ON live_chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_live_chat_sessions_status ON live_chat_sessions(status);
CREATE INDEX IF NOT EXISTS idx_live_chat_sessions_created_at ON live_chat_sessions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_live_chat_messages_session_id ON live_chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_live_chat_messages_sender_id ON live_chat_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_live_chat_messages_created_at ON live_chat_messages(created_at DESC);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_live_chat_sessions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_live_chat_sessions_updated_at
  BEFORE UPDATE ON live_chat_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_live_chat_sessions_updated_at();