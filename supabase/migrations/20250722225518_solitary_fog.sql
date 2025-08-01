/*
  # Add language column to user_insights table

  1. Schema Changes
    - Add `language` column to `user_insights` table to track the language of generated insights
    - Set default value to 'fr' for existing records
    - Add index for better query performance

  2. Data Migration
    - Update existing records to have 'fr' as default language
    - Ensure all future insights include language information
*/

-- Add language column to user_insights table
ALTER TABLE user_insights 
ADD COLUMN IF NOT EXISTS language text DEFAULT 'fr' NOT NULL;

-- Add index for better query performance on language filtering
CREATE INDEX IF NOT EXISTS idx_user_insights_language 
ON user_insights (language);

-- Add composite index for user_id and language lookups
CREATE INDEX IF NOT EXISTS idx_user_insights_user_language 
ON user_insights (user_id, language);

-- Update existing records to have 'fr' as default language
UPDATE user_insights 
SET language = 'fr' 
WHERE language IS NULL OR language = '';