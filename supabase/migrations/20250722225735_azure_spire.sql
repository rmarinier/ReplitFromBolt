/*
  # Add unique constraint for user_id and language combination

  1. Changes
    - Add unique constraint on (user_id, language) combination in user_insights table
    - This enables proper upsert operations when saving user insights in different languages

  2. Security
    - No changes to existing RLS policies
    - Maintains data integrity by preventing duplicate insights for same user/language pair
*/

-- Add unique constraint for user_id and language combination
ALTER TABLE user_insights ADD CONSTRAINT unique_user_language UNIQUE (user_id, language);