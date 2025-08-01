/*
  # Add language column to offer_summaries table

  1. Changes
    - Add `language` column to `offer_summaries` table with default value 'fr'
    - Update unique constraint to include language column
    - This enables storing translations of persona-specific summaries

  2. Security
    - No changes to existing RLS policies
*/

-- Add language column with default value 'fr'
ALTER TABLE offer_summaries 
ADD COLUMN language text NOT NULL DEFAULT 'fr';

-- Drop the existing unique constraint
ALTER TABLE offer_summaries 
DROP CONSTRAINT IF EXISTS unique_offer_persona;

-- Create a new unique constraint that includes the language column
ALTER TABLE offer_summaries 
ADD CONSTRAINT unique_offer_persona_language 
UNIQUE (offer_id, persona_type, language);

-- Update the index to include the language column
DROP INDEX IF EXISTS idx_offer_summaries_lookup;
CREATE INDEX idx_offer_summaries_lookup 
ON offer_summaries (offer_id, persona_type, language);