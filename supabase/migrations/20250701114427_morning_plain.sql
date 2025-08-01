/*
  # Add unique constraint for translation upserts

  1. Changes
    - Add unique constraint on (product_key, content_key, target_language)
    - This enables proper upsert operations in the translation service

  2. Security
    - No changes to existing RLS policies
*/

-- Add unique constraint to enable upsert operations
ALTER TABLE product_translations 
ADD CONSTRAINT unique_translation 
UNIQUE (product_key, content_key, target_language);