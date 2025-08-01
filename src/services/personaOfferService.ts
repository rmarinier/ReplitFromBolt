import { supabaseClient } from './supabaseClient';
import { geminiService } from './geminiService';
import { PersonaType } from '../data/keywords';
import { getProductById, Product } from '../data/products';
import i18n from '../i18n';
import i18n from '../i18n';

interface OfferSummary {
  id?: string;
  offer_id: string;
  persona_type: PersonaType;
  summary: string;
  language: string;
  created_at?: string;
}

class PersonaOfferService {
  private cache = new Map<string, OfferSummary>();

  private getCacheKey(offerId: string, personaType: PersonaType, language: string = 'fr'): string {
    return `${offerId}:${personaType}:${language}`;
  }

  async getOfferSummary(offerId: string, personaType: PersonaType, language: string = 'fr'): Promise<string> {
    // Vérifier le cache en mémoire d'abord
    const cacheKey = this.getCacheKey(offerId, personaType, language);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!.summary;
    }

    try {
      // Vérifier si un résumé existe déjà dans la base de données
      const { data, error } = await supabaseClient
        .from('offer_summaries')
        .select('summary')
        .eq('offer_id', offerId)
        .eq('persona_type', personaType)
        .eq('language', language)
        .maybeSingle();

      if (error) {
        console.warn('Error fetching offer summary:', error);
      } else if (data?.summary) {
        // Mettre en cache et retourner le résumé existant
        this.cache.set(cacheKey, data as OfferSummary);
        return data.summary;
      }

      // Générer un nouveau résumé si aucun n'existe
      const summary = await this.generateOfferSummary(offerId, personaType, language);
      
      // Sauvegarder le résumé dans la base de données
      await this.saveOfferSummary({
        offer_id: offerId,
        persona_type: personaType,
        language: language,
        summary
      });
      
      return summary;
    } catch (error) {
      console.warn('Failed to get offer summary, using fallback:', error);
      // Générer un résumé de secours en cas d'erreur
      return this.generateFallbackSummary(offerId, personaType, language);
    }
  }

  private async generateOfferSummary(offerId: string, personaType: PersonaType, targetLanguage: string = 'fr'): Promise<string> {
    const product = getProductById(offerId);
    if (!product) {
      return targetLanguage === 'fr' 
        ? "Information sur l'offre non disponible." 
        : "Product information not available.";
    }

    // Traduire le titre et la description du produit dans la langue cible
    const translatedTitle = i18n.t(product.title, { lng: targetLanguage });
    const translatedDescription = i18n.t(product.description, { lng: targetLanguage });
    
    // Traduire les fonctionnalités et avantages
    const translatedFeatures = product.features.map(feature => 
      typeof feature === 'string' ? feature : ''
    );
    
    const translatedBenefits = product.benefits.map(benefit => 
      typeof benefit === 'string' ? benefit : ''
    );

    const personaDisplayNames: Record<PersonaType, string> = {
      'ceo': 'CEO',
      'cto': 'CTO',
      'coo': 'COO',
      'cfo': 'CFO',
      'ciso': 'CISO',
      'data-leader': 'Data Leader',
      'ai-manager': 'AI Manager',
      'telecom-manager': 'Telecom Manager'
    };

    const personaDescriptions: Record<PersonaType, string> = {
      'ceo': 'Dirigeant intéressé par la vision stratégique, la transformation digitale, la compétitivité et l\'innovation',
      'cto': 'Responsable technique intéressé par l\'architecture, la scalabilité, l\'intégration et la migration',
      'coo': 'Responsable des opérations intéressé par l\'efficacité opérationnelle, l\'automatisation et la collaboration',
      'cfo': 'Responsable financier intéressé par la réduction des coûts, le ROI, le FinOps et l\'optimisation budgétaire',
      'ciso': 'Responsable de la sécurité intéressé par la cybersécurité, la conformité RGPD et la détection des menaces',
      'data-leader': 'Responsable des données intéressé par l\'intelligence artificielle, l\'analytics et les plateformes de données',
      'ai-manager': 'Responsable IA intéressé par l\'IA générative, les LLM et le machine learning',
      'telecom-manager': 'Responsable télécom intéressé par le SD-WAN, la connectivité et la téléphonie IP'
    };

    try {
      const prompt = `
Génère un résumé personnalisé et concis (maximum 50 mots) d'une offre commerciale pour un profil spécifique.
Le résumé doit être généré en ${targetLanguage} et utiliser un langage clair, non technique.

OFFRE:
- Nom: ${translatedTitle}
- Description: ${translatedDescription}
- Catégorie: ${product.category}
- Fonctionnalités: ${translatedFeatures.join(', ')}
- Avantages: ${translatedBenefits.join(', ')}
- Public cible: ${product.targetAudience.join(', ')}

PROFIL: ${personaDisplayNames[personaType]} (${personaDescriptions[personaType]})

INSTRUCTIONS:
1. Analyse l'offre et le profil du persona
2. Extrais les points clés qui correspondent aux objectifs et besoins spécifiques du persona
3. Génère un résumé concis (max 50 mots) mettant en avant:
   - Les bénéfices principaux pour ce persona
   - Les fonctionnalités essentielles répondant à ses objectifs
   - La proposition de valeur unique

IMPORTANT:
- Utilise un ton professionnel et direct
- Adapte le message aux préoccupations spécifiques du persona
- Évite le jargon marketing générique
- Sois précis et factuel

Format de sortie: Uniquement le résumé, sans introduction ni conclusion.
`;

      // Générer le résumé avec le prompt amélioré
      let summary = await geminiService.generateResponse(prompt, targetLanguage);
      
      // Vérifier si le résumé contient des clés de traduction (product.xxx)
      if (summary.includes('product.')) {
        // Nettoyer le résumé en remplaçant les clés de traduction par leur version traduite
        summary = summary.replace(/product\.\w+(\.\w+)*/g, translatedTitle);
      }
      
      return summary.trim();
    } catch (error) {
      // Check if the error is related to API quota/rate limits
      const errorMessage = error instanceof Error ? error.message : String(error);
      const isQuotaError = errorMessage.includes('429') || 
                          errorMessage.includes('quota') || 
                          errorMessage.includes('exhausted') ||
                          errorMessage.includes('limite de conversations');
      
      if (isQuotaError) {
        console.warn('API quota exhausted, using fallback summary:', errorMessage);
      } else {
        console.error('Error generating offer summary:', error);
      }
      
      return this.generateFallbackSummary(offerId, personaType, targetLanguage);
    }
  }

  private generateFallbackSummary(offerId: string, personaType: PersonaType, targetLanguage: string = 'fr'): string {
    const product = getProductById(offerId);
    if (!product) {
      return targetLanguage === 'fr' 
        ? "Information sur l'offre non disponible." 
        : "Product information not available.";
    }

    // Traduire le titre du produit
    const translatedTitle = i18n.t(product.title, { lng: targetLanguage });

    // Utiliser les résumés de secours traduits depuis les fichiers de traduction
    return i18n.t(`product.personaSummary.fallback.${personaType}`, {
      productName: translatedTitle,
      lng: targetLanguage,
      defaultValue: i18n.t('product.personaSummary.fallback.default', {
        productName: translatedTitle,
        lng: targetLanguage
      })
    });
  }

  private async saveOfferSummary(summary: OfferSummary): Promise<void> {
    try {
      const { error } = await supabaseClient
        .from('offer_summaries')
        .upsert(summary, {
          onConflict: 'offer_id,persona_type,language'
        });

      if (error) {
        console.warn('Error saving offer summary:', error);
      } else {
        // Mettre à jour le cache
        const cacheKey = this.getCacheKey(summary.offer_id, summary.persona_type, summary.language);
        this.cache.set(cacheKey, summary);
      }
    } catch (error) {
      console.error('Failed to save offer summary:', error);
    }
  }

  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Efface tous les résumés d'offres de la base de données et du cache
   * @returns Promise<void>
   */
  async clearAllOfferSummaries(): Promise<void> {
    // Vider le cache en mémoire
    this.cache.clear();
    
    try {
      // Vérifier si Supabase est disponible
      const { error } = await supabaseClient
        .from('offer_summaries')
        .delete()
        .gte('created_at', '1970-01-01'); // Cela supprimera toutes les entrées

      if (error) {
        console.warn('Error clearing offer summaries from Supabase:', error);
        throw new Error(`Failed to clear offer summaries: ${error.message}`);
      }

      console.log('Successfully cleared all offer summaries from database');
      return;
    } catch (error) {
      console.warn('Failed to clear offer summaries from Supabase:', error);
      throw error;
    }
  }
}

export const personaOfferService = new PersonaOfferService();