/*
  # Mise à jour de la table lead_profiles pour le suivi des contacts

  1. Modifications de la table
    - Ajout de la colonne `contact_status` pour suivre l'état du contact
    - Ajout de la colonne `last_contacted_at` pour la date du dernier contact
    - Ajout de la colonne `contacted_by` pour identifier l'agent qui a contacté

  2. Sécurité
    - Maintien des politiques RLS existantes
    - Ajout d'index pour optimiser les requêtes

  3. Valeurs par défaut
    - contact_status: 'pending' (en attente)
    - last_contacted_at: NULL
    - contacted_by: NULL
*/

-- Ajouter les nouvelles colonnes pour le suivi des contacts
DO $$
BEGIN
  -- Ajouter contact_status si elle n'existe pas
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lead_profiles' AND column_name = 'contact_status'
  ) THEN
    ALTER TABLE lead_profiles ADD COLUMN contact_status text DEFAULT 'pending';
  END IF;

  -- Ajouter last_contacted_at si elle n'existe pas
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lead_profiles' AND column_name = 'last_contacted_at'
  ) THEN
    ALTER TABLE lead_profiles ADD COLUMN last_contacted_at timestamptz DEFAULT NULL;
  END IF;

  -- Ajouter contacted_by si elle n'existe pas
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lead_profiles' AND column_name = 'contacted_by'
  ) THEN
    ALTER TABLE lead_profiles ADD COLUMN contacted_by text DEFAULT NULL;
  END IF;
END $$;

-- Créer des index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_lead_profiles_contact_status 
ON lead_profiles(contact_status);

CREATE INDEX IF NOT EXISTS idx_lead_profiles_last_contacted_at 
ON lead_profiles(last_contacted_at);

-- Ajouter une contrainte pour les valeurs valides de contact_status
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'lead_profiles_contact_status_check'
  ) THEN
    ALTER TABLE lead_profiles 
    ADD CONSTRAINT lead_profiles_contact_status_check 
    CHECK (contact_status IN ('pending', 'contacted', 'qualified', 'closed', 'not_interested'));
  END IF;
END $$;