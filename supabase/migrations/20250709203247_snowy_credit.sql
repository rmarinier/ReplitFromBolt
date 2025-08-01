/*
  # Fix offer_summaries table constraints

  1. Changes
    - Safely add language column if it doesn't exist
    - Drop and recreate unique constraint with language column
    - Update index to include language column
*/

-- Check if language column exists before adding it
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'offer_summaries' AND column_name = 'language'
  ) THEN
    ALTER TABLE offer_summaries ADD COLUMN language text NOT NULL DEFAULT 'fr';
  END IF;
END $$;

-- Drop the existing unique constraint if it exists
ALTER TABLE offer_summaries 
DROP CONSTRAINT IF EXISTS unique_offer_persona;

-- Check if the new constraint already exists before creating it
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'unique_offer_persona_language' 
    AND table_name = 'offer_summaries'
  ) THEN
    ALTER TABLE offer_summaries 
    ADD CONSTRAINT unique_offer_persona_language 
    UNIQUE (offer_id, persona_type, language);
  END IF;
END $$;

-- Update the index to include the language column
DROP INDEX IF EXISTS idx_offer_summaries_lookup;
CREATE INDEX idx_offer_summaries_lookup 
ON offer_summaries (offer_id, persona_type, language);