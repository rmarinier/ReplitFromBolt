/**
 * FUNCTION: userStoryService
 * ROLE: Service pour gérer les user stories dans la base de données Supabase
 * USER VALUE: Permet de tracer et gérer toutes les user stories du projet
 * USER STORY: As a project manager, I want to track all user stories so that I can monitor project progress and ensure business value delivery
 */

import { supabaseClient } from './supabaseClient';

export interface UserStory {
  id?: string;
  story_id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigned_to?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UserStoryFilters {
  status?: string;
  priority?: string;
  assigned_to?: string;
}

export interface UserStoryStats {
  total: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  completionRate: number;
}

class UserStoryService {
  /**
   * FUNCTION: addUserStory
   * ROLE: Ajoute une nouvelle user story à la base de données
   * USER VALUE: Permet de documenter de nouveaux besoins utilisateur
   * USER STORY: As a developer, I want to add new user stories so that I can track feature requirements
   */
  async addUserStory(story: Omit<UserStory, 'id' | 'created_at' | 'updated_at'>): Promise<UserStory | null> {
    try {
      const { data, error } = await supabaseClient
        .from('user_stories')
        .insert([story])
        .select()
        .single();

      if (error) {
        console.error('Error adding user story:', error);
        throw new Error(`Failed to add user story: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error in addUserStory:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: getUserStories
   * ROLE: Récupère les user stories avec filtres optionnels
   * USER VALUE: Permet de consulter et filtrer les user stories existantes
   * USER STORY: As a project manager, I want to view and filter user stories so that I can track project progress
   */
  async getUserStories(filters?: UserStoryFilters): Promise<UserStory[]> {
    try {
      let query = supabaseClient
        .from('user_stories')
        .select('*')
        .order('created_at', { ascending: false });

      // Appliquer les filtres
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      if (filters?.priority) {
        query = query.eq('priority', filters.priority);
      }
      if (filters?.assigned_to) {
        query = query.eq('assigned_to', filters.assigned_to);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching user stories:', error);
        throw new Error(`Failed to fetch user stories: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserStories:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: updateUserStory
   * ROLE: Met à jour une user story existante
   * USER VALUE: Permet de faire évoluer le statut et les détails des user stories
   * USER STORY: As a developer, I want to update user story status so that I can track progress
   */
  async updateUserStory(id: string, updates: Partial<UserStory>): Promise<UserStory | null> {
    try {
      const { data, error } = await supabaseClient
        .from('user_stories')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating user story:', error);
        throw new Error(`Failed to update user story: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error in updateUserStory:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: deleteUserStory
   * ROLE: Supprime une user story
   * USER VALUE: Permet de nettoyer les user stories obsolètes
   * USER STORY: As a project manager, I want to delete obsolete user stories so that I can keep the backlog clean
   */
  async deleteUserStory(id: string): Promise<boolean> {
    try {
      const { error } = await supabaseClient
        .from('user_stories')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting user story:', error);
        throw new Error(`Failed to delete user story: ${error.message}`);
      }

      return true;
    } catch (error) {
      console.error('Error in deleteUserStory:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: getUserStoryById
   * ROLE: Récupère une user story spécifique par son ID
   * USER VALUE: Permet de consulter les détails d'une user story
   * USER STORY: As a developer, I want to view specific user story details so that I can understand requirements
   */
  async getUserStoryById(id: string): Promise<UserStory | null> {
    try {
      const { data, error } = await supabaseClient
        .from('user_stories')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching user story by ID:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserStoryById:', error);
      return null;
    }
  }

  /**
   * FUNCTION: getUserStoryByStoryId
   * ROLE: Récupère une user story par son story_id unique
   * USER VALUE: Permet de retrouver une user story par son identifiant métier
   * USER STORY: As a developer, I want to find user stories by their business ID so that I can reference them easily
   */
  async getUserStoryByStoryId(storyId: string): Promise<UserStory | null> {
    try {
      const { data, error } = await supabaseClient
        .from('user_stories')
        .select('*')
        .eq('story_id', storyId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching user story by story_id:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserStoryByStoryId:', error);
      return null;
    }
  }

  /**
   * FUNCTION: getUserStoryStats
   * ROLE: Calcule les statistiques des user stories
   * USER VALUE: Fournit une vue d'ensemble du projet et de son avancement
   * USER STORY: As a project manager, I want to see user story statistics so that I can track project health
   */
  async getUserStoryStats(): Promise<UserStoryStats> {
    try {
      const stories = await this.getUserStories();
      
      const stats: UserStoryStats = {
        total: stories.length,
        byStatus: {},
        byPriority: {},
        completionRate: 0
      };

      stories.forEach(story => {
        // Compter par statut
        stats.byStatus[story.status] = (stats.byStatus[story.status] || 0) + 1;
        
        // Compter par priorité
        stats.byPriority[story.priority] = (stats.byPriority[story.priority] || 0) + 1;
      });

      // Calculer le taux de completion
      const completedStories = stats.byStatus['completed'] || 0;
      stats.completionRate = stats.total > 0 ? (completedStories / stats.total) * 100 : 0;

      return stats;
    } catch (error) {
      console.error('Error in getUserStoryStats:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: addInitialUserStories
   * ROLE: Ajoute les user stories initiales du projet
   * USER VALUE: Initialise la base de données avec les user stories existantes
   * USER STORY: As a project manager, I want to populate initial user stories so that I can start tracking from existing requirements
   */
  async addInitialUserStories(): Promise<void> {
    const initialStories: Omit<UserStory, 'id' | 'created_at' | 'updated_at'>[] = [
      {
        story_id: 'US-001',
        title: 'Navigation multilingue',
        description: 'En tant qu\'utilisateur, je veux pouvoir naviguer sur le site dans ma langue préférée pour une meilleure compréhension.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-002',
        title: 'Chat IA personnalisé',
        description: 'En tant qu\'utilisateur, je veux discuter avec un assistant IA qui comprend mes besoins spécifiques pour obtenir des recommandations pertinentes.',
        status: 'completed',
        priority: 'critical'
      },
      {
        story_id: 'US-003',
        title: 'Système de panier e-commerce',
        description: 'En tant qu\'utilisateur, je veux pouvoir ajouter des produits à mon panier pour faciliter ma commande.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-004',
        title: 'Profils persona dynamiques',
        description: 'En tant qu\'utilisateur, je veux que le site s\'adapte à mon profil professionnel pour voir du contenu pertinent.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-005',
        title: 'Console agents commerciaux',
        description: 'En tant qu\'agent commercial, je veux accéder à un tableau de bord pour gérer mes leads et suivre les performances.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-006',
        title: 'Traduction automatique persistante',
        description: 'En tant qu\'utilisateur international, je veux que le contenu soit traduit automatiquement et sauvegardé pour de meilleures performances.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-007',
        title: 'Recommandations IA personnalisées',
        description: 'En tant qu\'utilisateur, je veux recevoir des recommandations de produits basées sur mes interactions pour découvrir des solutions adaptées.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-008',
        title: 'Gestion des thèmes sombre/clair',
        description: 'En tant qu\'utilisateur, je veux pouvoir choisir entre un thème sombre et clair pour mon confort visuel.',
        status: 'completed',
        priority: 'low'
      },
      {
        story_id: 'US-041',
        title: 'Évaluation des réponses de l\'agent IA (pouce haut/bas)',
        description: 'En tant qu\'utilisateur, je veux pouvoir évaluer les réponses de l\'agent IA (pouce haut/bas) afin d\'améliorer la qualité des interactions.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-042',
        title: 'Gestion de l\'identifiant utilisateur pour les recommandations personnalisées',
        description: 'En tant qu\'utilisateur, je veux pouvoir changer mon identifiant utilisateur pour réinitialiser ou gérer mes recommandations personnalisées.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-009',
        title: 'Interface de gestion des user stories',
        description: 'En tant que chef de projet, je veux pouvoir gérer les user stories via une interface web pour suivre l\'avancement du projet.',
        status: 'in_progress',
        priority: 'medium',
        assigned_to: 'Équipe Dev'
      },
      {
        story_id: 'US-010',
        title: 'Système de lead scoring automatique',
        description: 'En tant qu\'agent commercial, je veux que les prospects soient automatiquement scorés pour prioriser mes actions.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-011',
        title: 'Recherche de produits par mots-clés',
        description: 'En tant qu\'utilisateur, je veux pouvoir rechercher des produits en utilisant des mots-clés dans l\'agent IA afin de trouver rapidement des solutions pertinentes.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-012',
        title: 'Interface à deux colonnes pour affinage de recherche',
        description: 'En tant qu\'utilisateur, je veux pouvoir affiner ma recherche de produits en ajoutant plusieurs mots-clés dans une interface dédiée afin de cibler précisément mes besoins.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-013',
        title: 'Prise de contact avec un expert',
        description: 'En tant qu\'utilisateur, je veux pouvoir contacter facilement un expert Orange Business via l\'agent IA afin d\'obtenir une assistance personnalisée.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-014',
        title: 'Saisie vocale pour l\'agent IA',
        description: 'En tant qu\'utilisateur, je veux pouvoir interagir avec l\'agent IA en utilisant ma voix afin de communiquer plus naturellement.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-015',
        title: 'Téléchargement de fichiers pour le contexte IA',
        description: 'En tant qu\'utilisateur, je veux pouvoir télécharger des fichiers à l\'agent IA afin qu\'il utilise mes documents comme contexte dans notre conversation.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-016',
        title: 'Visualisation de l\'historique de chat',
        description: 'En tant qu\'agent commercial, je veux pouvoir consulter l\'historique de chat d\'un utilisateur afin de comprendre ses interactions passées et ses besoins.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-017',
        title: 'Résumé IA de l\'historique de chat',
        description: 'En tant qu\'agent commercial, je veux un résumé généré par l\'IA de l\'historique de chat d\'un utilisateur afin de saisir rapidement ses intérêts et besoins clés.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-018',
        title: 'Recommandations de produits basées sur l\'historique',
        description: 'En tant qu\'agent commercial, je veux voir des recommandations de produits basées sur l\'historique de chat d\'un utilisateur afin de lui proposer des solutions pertinentes.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-019',
        title: 'Gestion des notifications de promotion',
        description: 'En tant qu\'utilisateur, je veux pouvoir contrôler si je reçois des notifications de promotion afin de gérer mon expérience.',
        status: 'completed',
        priority: 'low'
      },
      {
        story_id: 'US-020',
        title: 'Résumés d\'offres spécifiques au persona',
        description: 'En tant qu\'utilisateur, je veux voir des résumés de produits adaptés à mon profil professionnel afin de comprendre rapidement leur pertinence pour mon rôle.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-021',
        title: 'Nuage de mots-clés interactif',
        description: 'En tant qu\'utilisateur, je veux voir un nuage de mots-clés colorés par persona afin de découvrir facilement les solutions adaptées à mon profil.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-022',
        title: 'Suggestions de mots-clés basées sur les résultats',
        description: 'En tant qu\'utilisateur, je veux recevoir des suggestions de mots-clés basées sur mes recherches afin d\'affiner et d\'améliorer mes résultats.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-023',
        title: 'Scoring de pertinence des offres',
        description: 'En tant qu\'utilisateur, je veux voir un score de pertinence pour chaque offre afin de comprendre à quel point elle correspond à mes critères.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-024',
        title: 'Modal de contact expert avec formulaire',
        description: 'En tant qu\'utilisateur, je veux pouvoir remplir un formulaire de contact détaillé afin d\'être recontacté par un expert selon mes préférences.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-025',
        title: 'Synthèse vocale des réponses IA',
        description: 'En tant qu\'utilisateur, je veux pouvoir écouter les réponses de l\'agent IA afin d\'avoir une expérience multimodale.',
        status: 'completed',
        priority: 'low'
      },
      {
        story_id: 'US-026',
        title: 'Suggestions de produits complémentaires dans le panier',
        description: 'En tant qu\'utilisateur, je veux recevoir des suggestions de produits complémentaires lors de l\'ajout au panier afin d\'optimiser ma solution.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-027',
        title: 'Export de l\'historique de conversation',
        description: 'En tant qu\'agent commercial, je veux pouvoir exporter l\'historique de conversation d\'un utilisateur afin de le partager ou l\'archiver.',
        status: 'completed',
        priority: 'low'
      },
      {
        story_id: 'US-028',
        title: 'Gestion des préférences de traduction',
        description: 'En tant qu\'administrateur, je veux pouvoir gérer les paramètres de traduction automatique afin d\'optimiser les performances du système.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-029',
        title: 'Statistiques de performance des traductions',
        description: 'En tant qu\'administrateur, je veux voir des statistiques sur les traductions afin de monitorer la performance du système.',
        status: 'completed',
        priority: 'low'
      },
      {
        story_id: 'US-030',
        title: 'Questions suggérées contextuelles par persona',
        description: 'En tant qu\'utilisateur, je veux voir des questions suggérées adaptées à mon profil professionnel afin de découvrir rapidement les informations pertinentes.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-031',
        title: 'Réinitialisation de conversation IA',
        description: 'En tant qu\'utilisateur, je veux pouvoir réinitialiser ma conversation avec l\'agent IA afin de repartir sur une nouvelle discussion.',
        status: 'completed',
        priority: 'low'
      },
      {
        story_id: 'US-032',
        title: 'Indicateurs visuels de traduction en cours',
        description: 'En tant qu\'utilisateur, je veux voir des indicateurs visuels quand une traduction est en cours afin de comprendre l\'état du système.',
        status: 'completed',
        priority: 'low'
      },
      {
        story_id: 'US-033',
        title: 'Menu burger responsive avec navigation complète',
        description: 'En tant qu\'utilisateur mobile, je veux accéder à toutes les fonctionnalités via un menu burger afin de naviguer facilement sur tous les appareils.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-034',
        title: 'Pages produits avec traduction automatique',
        description: 'En tant qu\'utilisateur international, je veux que toutes les pages produits soient automatiquement traduites afin de comprendre les offres dans ma langue.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-035',
        title: 'Assistant IA spécialisé Live Intelligence',
        description: 'En tant qu\'utilisateur sur la page Live Intelligence, je veux un assistant IA spécialisé qui connaît parfaitement ce produit afin d\'obtenir des réponses expertes.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-036',
        title: 'Gestion des erreurs de traduction avec fallback',
        description: 'En tant qu\'utilisateur, je veux que le système affiche le contenu original si la traduction échoue afin de toujours avoir accès à l\'information.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-037',
        title: 'Cache intelligent des traductions',
        description: 'En tant qu\'utilisateur, je veux que les traductions soient mises en cache afin d\'avoir des temps de chargement rapides lors de mes visites suivantes.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-038',
        title: 'Tri des produits par pertinence persona',
        description: 'En tant qu\'utilisateur avec un persona sélectionné, je veux que les produits soient triés par pertinence pour mon profil afin de voir en premier les solutions les plus adaptées.',
        status: 'completed',
        priority: 'medium'
      },
      {
        story_id: 'US-039',
        title: 'Accessibilité complète avec support clavier et lecteur d\'écran',
        description: 'En tant qu\'utilisateur avec des besoins d\'accessibilité, je veux pouvoir naviguer entièrement au clavier et avec un lecteur d\'écran afin d\'accéder à toutes les fonctionnalités.',
        status: 'completed',
        priority: 'high'
      },
      {
        story_id: 'US-040',
        title: 'Gestion des états de chargement et d\'erreur',
        description: 'En tant qu\'utilisateur, je veux voir des indicateurs clairs de chargement et des messages d\'erreur compréhensibles afin de comprendre l\'état du système.',
        status: 'completed',
        priority: 'medium'
      }
    ];

    try {
      // Ajouter les stories initiales (en évitant les doublons)
      for (const story of initialStories) {
        // Vérifier si cette story existe déjà
        const existingStory = await this.getUserStoryByStoryId(story.story_id);
        if (!existingStory) {
          await this.addUserStory(story);
          console.log(`Added user story: ${story.story_id}`);
        } else {
          console.log(`User story ${story.story_id} already exists, skipping`);
        }
      }

      console.log(`Successfully added ${initialStories.length} initial user stories`);
    } catch (error) {
      console.error('Error adding initial user stories:', error);
      throw error;
    }
  }
}

export const userStoryService = new UserStoryService();