/*
  # Add last active tracking to user preferences

  1. Schema Changes
    - Add `last_active_at` column to `user_preferences` table
    - Add index for efficient querying of active users

  2. Purpose
    - Track when users were last active on the site
    - Enable real-time monitoring of online users
    - Support customer service dashboard functionality
*/

-- Add last_active_at column to user_preferences table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences' AND column_name = 'last_active_at'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN last_active_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Create index for efficient querying of active users
CREATE INDEX IF NOT EXISTS idx_user_preferences_last_active_at 
ON user_preferences (last_active_at DESC);

-- Update existing records to have a last_active_at value
UPDATE user_preferences 
SET last_active_at = updated_at 
WHERE last_active_at IS NULL;