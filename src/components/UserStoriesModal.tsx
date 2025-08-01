import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Edit, Trash2, Save, Ambulance as Cancel, Filter, Search, BarChart3, CheckCircle, Clock, AlertCircle, XCircle, Pause, RefreshCw } from 'lucide-react';
import { userStoryService, UserStory, UserStoryFilters, UserStoryStats } from '../services/userStoryService';

interface UserStoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserStoriesModal({ isOpen, onClose }: UserStoriesModalProps) {
  const [userStories, setUserStories] = useState<UserStory[]>([]);
  const [stats, setStats] = useState<UserStoryStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingStory, setEditingStory] = useState<UserStory | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [filters, setFilters] = useState<UserStoryFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  // Empêcher le défilement du corps de la page lorsque le modal est ouvert
  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY;
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      const scrollY = document.body.style.top;
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  // Charger les données quand la modal s'ouvre
  useEffect(() => {
    if (isOpen) {
      loadUserStories();
      loadStats();
    }
  }, [isOpen]);

  const loadUserStories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const stories = await userStoryService.getUserStories(filters);
      setUserStories(stories);
    } catch (error) {
      console.error('Error loading user stories:', error);
      setError('Erreur lors du chargement des user stories');
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await userStoryService.getUserStoryStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleCreateStory = async (storyData: Omit<UserStory, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      await userStoryService.addUserStory(storyData);
      setIsCreating(false);
      loadUserStories();
      loadStats();
    } catch (error) {
      console.error('Error creating user story:', error);
      setError('Erreur lors de la création de la user story');
    }
  };

  const handleUpdateStory = async (id: string, updates: Partial<UserStory>) => {
    try {
      await userStoryService.updateUserStory(id, updates);
      setEditingStory(null);
      loadUserStories();
      loadStats();
    } catch (error) {
      console.error('Error updating user story:', error);
      setError('Erreur lors de la mise à jour de la user story');
    }
  };

  const handleDeleteStory = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette user story ?')) {
      try {
        await userStoryService.deleteUserStory(id);
        loadUserStories();
        loadStats();
      } catch (error) {
        console.error('Error deleting user story:', error);
        setError('Erreur lors de la suppression de la user story');
      }
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="text-green-500" size={16} />;
      case 'in_progress': return <Clock className="text-blue-500" size={16} />;
      case 'blocked': return <AlertCircle className="text-red-500" size={16} />;
      case 'cancelled': return <XCircle className="text-gray-500" size={16} />;
      default: return <Pause className="text-yellow-500" size={16} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  const filteredStories = userStories.filter(story => {
    const matchesSearch = searchTerm === '' || 
      story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      story.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      story.story_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4">
      <div ref={modalRef} className="bg-white dark:bg-grey-900 rounded-lg max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col transition-colors duration-300">
        {/* Header */}
        <div className="bg-white dark:bg-grey-900 text-grey-900 dark:text-grey-100 p-6 flex items-center justify-between border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
          <div>
            <h2 className="text-xl font-bold">Gestion des User Stories</h2>
            <p className="text-grey-600 dark:text-grey-400 text-sm transition-colors duration-300">
              Interface de gestion des user stories du projet
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                loadUserStories();
                loadStats();
              }}
              className="flex items-center space-x-2 text-digital-orange-1 hover:text-digital-orange-2 transition-colors"
              title="Actualiser les données"
            >
              <RefreshCw size={18} />
              <span className="text-sm">Actualiser</span>
            </button>
            <button
              onClick={() => userStoryService.addInitialUserStories().then(() => {
                loadUserStories();
                loadStats();
              })}
              className="flex items-center space-x-2 text-green-600 hover:text-green-700 transition-colors"
              title="Initialiser les user stories"
            >
              <Plus size={18} />
              <span className="text-sm">Initialiser</span>
            </button>
            <button
              onClick={onClose}
              className="hover:bg-grey-100 dark:hover:bg-grey-800 p-2 rounded-full transition-colors text-grey-600 dark:text-grey-400"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        {stats && (
          <div className="p-6 border-b border-grey-200 dark:border-grey-700 bg-grey-50 dark:bg-grey-800 transition-colors duration-300">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-grey-900 rounded-lg p-4 transition-colors duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-grey-600 dark:text-grey-400 text-sm">Total</p>
                    <p className="text-2xl font-bold text-grey-900 dark:text-grey-100">{stats.total}</p>
                  </div>
                  <BarChart3 className="text-blue-500" size={24} />
                </div>
              </div>
              <div className="bg-white dark:bg-grey-900 rounded-lg p-4 transition-colors duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-grey-600 dark:text-grey-400 text-sm">Complétées</p>
                    <p className="text-2xl font-bold text-green-600">{stats.byStatus.completed || 0}</p>
                  </div>
                  <CheckCircle className="text-green-500" size={24} />
                </div>
              </div>
              <div className="bg-white dark:bg-grey-900 rounded-lg p-4 transition-colors duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-grey-600 dark:text-grey-400 text-sm">En cours</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.byStatus.in_progress || 0}</p>
                  </div>
                  <Clock className="text-blue-500" size={24} />
                </div>
              </div>
              <div className="bg-white dark:bg-grey-900 rounded-lg p-4 transition-colors duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-grey-600 dark:text-grey-400 text-sm">Taux de completion</p>
                    <p className="text-2xl font-bold text-purple-600">{Math.round(stats.completionRate)}%</p>
                  </div>
                  <BarChart3 className="text-purple-500" size={24} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="p-6 border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-grey-400" />
              <input
                type="text"
                placeholder="Rechercher des user stories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-grey-300 dark:border-grey-600 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-white dark:bg-grey-800 text-grey-900 dark:text-grey-100 transition-colors duration-300"
              />
            </div>
            <button
              onClick={() => setIsCreating(true)}
              className="bg-digital-orange-1 text-white px-4 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors flex items-center"
            >
              <Plus size={16} className="mr-2" />
              Nouvelle User Story
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded-lg text-sm flex items-center">
            <AlertCircle size={16} className="mr-2" />
            {error}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-digital-orange-1 mx-auto"></div>
              <p className="mt-2 text-grey-600 dark:text-grey-400">Chargement des user stories...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredStories.map((story) => (
                <div key={story.id} className="bg-white dark:bg-grey-800 rounded-lg p-6 shadow-sm border border-grey-200 dark:border-grey-700 transition-colors duration-300">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="text-sm font-mono text-grey-500 dark:text-grey-400 bg-grey-100 dark:bg-grey-700 px-2 py-1 rounded transition-colors duration-300">
                          {story.story_id}
                        </span>
                        {getStatusIcon(story.status)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(story.priority)}`}>
                          {story.priority}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">
                        {story.title}
                      </h3>
                      {story.description && (
                        <p className="text-grey-600 dark:text-grey-400 mb-3 transition-colors duration-300">
                          {story.description}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 text-sm text-grey-500 dark:text-grey-400 transition-colors duration-300">
                        {story.assigned_to && (
                          <span>Assigné à: {story.assigned_to}</span>
                        )}
                        {story.estimated_effort && (
                          <span>• Effort estimé: {story.estimated_effort}h</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setEditingStory(story)}
                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteStory(story.id!)}
                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredStories.length === 0 && !isLoading && (
                <div className="text-center py-12">
                  <p className="text-grey-600 dark:text-grey-400">Aucune user story trouvée</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-grey-200 dark:border-grey-700 p-4 flex justify-end transition-colors duration-300">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-grey-200 dark:bg-grey-800 text-grey-800 dark:text-grey-200 rounded-lg hover:bg-grey-300 dark:hover:bg-grey-700 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}