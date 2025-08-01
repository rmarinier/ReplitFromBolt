/*
  # Création de la table user_stories

  1. Nouvelle Table
    - `user_stories`
      - `id` (uuid, primary key)
      - `story_id` (text, unique) - Identifiant unique de la user story
      - `title` (text) - Titre de la user story
      - `description` (text) - Description détaillée
      - `persona` (text) - Persona concerné (CEO, CTO, etc.)
      - `component` (text) - Composant/page concerné
      - `status` (text) - Statut (pending, in_progress, completed, blocked)
      - `priority` (text) - Priorité (low, medium, high, critical)
      - `business_value` (text) - Valeur métier apportée
      - `acceptance_criteria` (text) - Critères d'acceptation
      - `assigned_to` (text) - Personne assignée
      - `estimated_effort` (integer) - Effort estimé en points
      - `actual_effort` (integer) - Effort réel en points
      - `tags` (text[]) - Tags pour catégoriser
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Sécurité
    - Enable RLS sur la table `user_stories`
    - Politiques pour lecture/écriture publique (à ajuster selon besoins)

  3. Fonctions
    - Trigger pour mise à jour automatique du champ `updated_at`
*/

-- Création de la table user_stories
CREATE TABLE IF NOT EXISTS public.user_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  persona TEXT,
  component TEXT,
  status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked', 'cancelled')),
  priority TEXT DEFAULT 'medium' NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  business_value TEXT,
  acceptance_criteria TEXT,
  assigned_to TEXT,
  estimated_effort INTEGER DEFAULT 0,
  actual_effort INTEGER DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_stories ENABLE ROW LEVEL SECURITY;

-- Politiques de sécurité (lecture publique, écriture pour tous - à ajuster selon vos besoins)
CREATE POLICY "Allow public read access to user stories"
  ON public.user_stories
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public write access to user stories"
  ON public.user_stories
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to user stories"
  ON public.user_stories
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Allow public delete access to user stories"
  ON public.user_stories
  FOR DELETE
  TO public
  USING (true);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION public.update_user_stories_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger pour la mise à jour automatique
CREATE TRIGGER update_user_stories_updated_at
  BEFORE UPDATE ON public.user_stories
  FOR EACH ROW EXECUTE FUNCTION public.update_user_stories_updated_at();

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_user_stories_status ON public.user_stories(status);
CREATE INDEX IF NOT EXISTS idx_user_stories_priority ON public.user_stories(priority);
CREATE INDEX IF NOT EXISTS idx_user_stories_persona ON public.user_stories(persona);
CREATE INDEX IF NOT EXISTS idx_user_stories_component ON public.user_stories(component);
CREATE INDEX IF NOT EXISTS idx_user_stories_created_at ON public.user_stories(created_at DESC);