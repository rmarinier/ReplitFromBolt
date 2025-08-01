/*
  # Add index for chat history queries

  1. Changes
    - Add index on user_id and created_at for better performance when querying chat history
    - This will improve the performance of the chat history viewer

  2. Security
    - No changes to existing RLS policies
*/

-- Check if the index already exists before creating it
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE indexname = 'idx_chat_messages_user_id_created_at'
  ) THEN
    CREATE INDEX idx_chat_messages_user_id_created_at 
    ON public.chat_messages(user_id, created_at DESC);
  END IF;
END $$;