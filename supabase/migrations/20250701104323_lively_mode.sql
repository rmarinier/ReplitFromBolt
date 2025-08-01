/*
  # Système de traduction automatique

  1. Nouvelles tables
    - `product_translations`
      - `id` (uuid, primary key)
      - `product_key` (text) - Identifiant unique du produit/page
      - `content_key` (text) - Clé du contenu spécifique (title, description, etc.)
      - `source_language` (text) - Langue source
      - `target_language` (text) - Langue cible
      - `source_content` (text) - Contenu original
      - `translated_content` (text) - Contenu traduit
      - `translation_status` (text) - Statut de la traduction
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Sécurité
    - Enable RLS sur `product_translations`
    - Politique pour permettre la lecture publique
    - Politique pour permettre l'écriture publique (pour l'auto-traduction)
*/

CREATE TABLE IF NOT EXISTS product_translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_key text NOT NULL,
  content_key text NOT NULL,
  source_language text NOT NULL DEFAULT 'fr',
  target_language text NOT NULL,
  source_content text NOT NULL,
  translated_content text NOT NULL,
  translation_status text NOT NULL DEFAULT 'completed',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Index pour améliorer les performances de recherche
CREATE INDEX IF NOT EXISTS idx_product_translations_lookup 
ON product_translations (product_key, content_key, target_language);

CREATE INDEX IF NOT EXISTS idx_product_translations_status 
ON product_translations (translation_status);

-- Enable RLS
ALTER TABLE product_translations ENABLE ROW LEVEL SECURITY;

-- Politique pour permettre la lecture publique
CREATE POLICY "Allow public read access to translations"
  ON product_translations
  FOR SELECT
  TO public
  USING (true);

-- Politique pour permettre l'écriture publique (pour l'auto-traduction)
CREATE POLICY "Allow public write access to translations"
  ON product_translations
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Politique pour permettre la mise à jour publique
CREATE POLICY "Allow public update access to translations"
  ON product_translations
  FOR UPDATE
  TO public
  USING (true);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger pour mettre à jour updated_at automatiquement
CREATE TRIGGER update_product_translations_updated_at
  BEFORE UPDATE ON product_translations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();