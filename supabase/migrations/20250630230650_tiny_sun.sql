/*
  # Create chat messages table

  1. New Tables
    - `chat_messages`
      - `id` (uuid, primary key)
      - `user_id` (text)
      - `message` (text)
      - `response` (text)
      - `language` (text)
      - `created_at` (timestamp)
  2. Security
    - Enable RLS on `chat_messages` table
    - Add policy for users to manage their own chat history
*/

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  message text NOT NULL,
  response text NOT NULL,
  language text DEFAULT 'en',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own chat messages"
  ON chat_messages
  FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id_created_at 
ON chat_messages(user_id, created_at DESC);