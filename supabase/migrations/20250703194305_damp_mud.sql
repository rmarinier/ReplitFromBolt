/*
  # Create offer summaries table for persona-specific content

  1. New Tables
    - `offer_summaries`
      - `id` (uuid, primary key)
      - `offer_id` (text) - Identifiant unique de l'offre
      - `persona_type` (text) - Type de persona (ceo, cto, etc.)
      - `summary` (text) - Résumé personnalisé pour ce persona
      - `created_at` (timestamp)
  2. Security
    - Enable RLS on `offer_summaries` table
    - Add policy for public read access
    - Add policy for public write access
*/

CREATE TABLE IF NOT EXISTS offer_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id text NOT NULL,
  persona_type text NOT NULL,
  summary text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Index pour améliorer les performances de recherche
CREATE INDEX IF NOT EXISTS idx_offer_summaries_lookup 
ON offer_summaries (offer_id, persona_type);

-- Contrainte unique pour éviter les doublons
ALTER TABLE offer_summaries 
ADD CONSTRAINT unique_offer_persona 
UNIQUE (offer_id, persona_type);

-- Enable RLS
ALTER TABLE offer_summaries ENABLE ROW LEVEL SECURITY;

-- Politique pour permettre la lecture publique
CREATE POLICY "Allow public read access to offer summaries"
  ON offer_summaries
  FOR SELECT
  TO public
  USING (true);

-- Politique pour permettre l'écriture publique
CREATE POLICY "Allow public write access to offer summaries"
  ON offer_summaries
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Politique pour permettre la mise à jour publique
CREATE POLICY "Allow public update access to offer summaries"
  ON offer_summaries
  FOR UPDATE
  TO public
  USING (true);