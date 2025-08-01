/*
  # Add chat rating column to chat_messages table

  1. Changes
    - Add `chat_rating` column to `chat_messages` table
    - Add CHECK constraint to ensure rating values are -1, 0, or 1
    - Add index for performance on rating queries

  2. Security
    - No changes to RLS policies needed as existing policies cover the new column
*/

-- Add chat_rating column to chat_messages table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_messages' AND column_name = 'chat_rating'
  ) THEN
    ALTER TABLE chat_messages ADD COLUMN chat_rating smallint DEFAULT 0;
  END IF;
END $$;

-- Add CHECK constraint for chat_rating values
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'chat_messages' AND constraint_name = 'chat_messages_chat_rating_check'
  ) THEN
    ALTER TABLE chat_messages ADD CONSTRAINT chat_messages_chat_rating_check 
    CHECK (chat_rating IN (-1, 0, 1));
  END IF;
END $$;

-- Add index for performance on rating queries
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE tablename = 'chat_messages' AND indexname = 'idx_chat_messages_rating'
  ) THEN
    CREATE INDEX idx_chat_messages_rating ON chat_messages(chat_rating);
  END IF;
END $$;