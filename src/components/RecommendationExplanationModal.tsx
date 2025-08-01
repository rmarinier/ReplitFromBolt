/**
 * FUNCTION: RecommendationExplanationModal
 * ROLE: Modal explaining how personalized recommendations work and allowing user ID change
 * USER VALUE: Provides transparency about recommendation system and allows users to reset their data
 * USER STORY: As a user, I want to understand how recommendations are generated and be able to reset my profile so that I can control my data
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, HelpCircle, User, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface RecommendationExplanationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserId: string;
  onUserIdChange: (newUserId: string) => void;
}

export default function RecommendationExplanationModal({
  isOpen,
  onClose,
  currentUserId,
  onUserIdChange
}: RecommendationExplanationModalProps) {
  const { t } = useTranslation();
  const [newUserId, setNewUserId] = useState('');
  const [isChanging, setIsChanging] = useState(false);
  const [changeSuccess, setChangeSuccess] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setNewUserId('');
      setIsChanging(false);
      setChangeSuccess(false);
    }
  }, [isOpen]);

  // Prevent body scroll when modal is open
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

  const handleUserIdChange = async () => {
    if (!newUserId.trim()) return;
    
    setIsChanging(true);
    try {
      // Generate a new user ID or use the provided one
      const finalUserId = newUserId.trim() || Math.random().toString(36).substr(2, 9);
      
      // Call the parent function to update the user ID
      onUserIdChange(finalUserId);
      
      setChangeSuccess(true);
      
      // Close modal after a short delay
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error changing user ID:', error);
    } finally {
      setIsChanging(false);
    }
  };

  const generateRandomUserId = () => {
    const randomId = Math.random().toString(36).substr(2, 9);
    setNewUserId(randomId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-[60] flex items-center justify-center p-4">
      <div 
        ref={modalRef} 
        className="bg-white dark:bg-grey-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-xl transition-colors duration-300"
      >
        {/* Header */}
        <div className="bg-digital-orange-1 text-white p-4 flex items-center justify-between">
          <div className="flex items-center">
            <HelpCircle size={18} className="mr-2" />
            <h2 className="font-medium">
              {t('recommendationExplanation.title')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/20 p-1 rounded-full transition-colors"
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {changeSuccess ? (
            <div className="text-center py-8">
              <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
              <h3 className="text-xl font-semibold text-grey-900 dark:text-grey-100 mb-2">
                {t('recommendationExplanation.changeSuccess')}
              </h3>
              <p className="text-grey-600 dark:text-grey-400">
                {t('recommendationExplanation.changeSuccessMessage')}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* How it works section */}
              <div>
                <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 mb-4">
                  {t('recommendationExplanation.howItWorks')}
                </h3>
                <div className="space-y-4 text-grey-700 dark:text-grey-300">
                  <p>{t('recommendationExplanation.description')}</p>
                  
                  <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4">
                    <h4 className="font-medium text-grey-900 dark:text-grey-100 mb-3">
                      {t('recommendationExplanation.processTitle')}
                    </h4>
                    <ol className="list-decimal list-inside space-y-2 text-sm">
                      <li>{t('recommendationExplanation.step1')}</li>
                      <li>{t('recommendationExplanation.step2')}</li>
                      <li>{t('recommendationExplanation.step3')}</li>
                      <li>{t('recommendationExplanation.step4')}</li>
                    </ol>
                  </div>
                </div>
              </div>

              {/* Calculation method section */}
              <div>
                <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 mb-4">
                  {t('recommendationExplanation.calculationMethod')}
                </h3>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <p className="text-blue-800 dark:text-blue-200 text-sm mb-3">
                    {t('recommendationExplanation.calculationDescription')}
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-blue-700 dark:text-blue-300">
                    <li>{t('recommendationExplanation.criteria1')}</li>
                    <li>{t('recommendationExplanation.criteria2')}</li>
                    <li>{t('recommendationExplanation.criteria3')}</li>
                    <li>{t('recommendationExplanation.criteria4')}</li>
                    <li>{t('recommendationExplanation.criteria5')}</li>
                  </ul>
                </div>
              </div>

              {/* Current user ID section */}
              <div>
                <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 mb-4">
                  {t('recommendationExplanation.currentUserId')}
                </h3>
                <div className="bg-grey-100 dark:bg-grey-800 rounded-lg p-4 flex items-center">
                  <User size={20} className="text-grey-500 mr-3" />
                  <span className="font-mono text-grey-900 dark:text-grey-100">{currentUserId}</span>
                </div>
              </div>

              {/* Change user ID section */}
              <div>
                <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 mb-4">
                  {t('recommendationExplanation.changeUserId')}
                </h3>
                <p className="text-grey-600 dark:text-grey-400 mb-4 text-sm">
                  {t('recommendationExplanation.changeUserIdDescription')}
                </p>
                
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newUserId}
                      onChange={(e) => setNewUserId(e.target.value)}
                      placeholder={t('recommendationExplanation.newUserIdPlaceholder')}
                      className="flex-1 px-3 py-2 border border-grey-300 dark:border-grey-600 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-white dark:bg-grey-800 text-grey-900 dark:text-grey-100"
                    />
                    <button
                      onClick={generateRandomUserId}
                      className="px-3 py-2 bg-grey-200 dark:bg-grey-700 text-grey-700 dark:text-grey-300 rounded-lg hover:bg-grey-300 dark:hover:bg-grey-600 transition-colors"
                      title={t('recommendationExplanation.generateRandom')}
                    >
                      <RefreshCw size={16} />
                    </button>
                  </div>
                  
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                    <div className="flex items-start">
                      <AlertCircle size={16} className="text-yellow-600 dark:text-yellow-400 mr-2 mt-0.5 flex-shrink-0" />
                      <p className="text-yellow-800 dark:text-yellow-200 text-sm">
                        {t('recommendationExplanation.warning')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        {!changeSuccess && (
          <div className="border-t border-grey-200 dark:border-grey-700 p-4 flex justify-between">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-grey-200 dark:bg-grey-700 text-grey-800 dark:text-grey-200 rounded-lg hover:bg-grey-300 dark:hover:bg-grey-600 transition-colors"
            >
              {t('common.close')}
            </button>
            
            <button
              onClick={handleUserIdChange}
              disabled={!newUserId.trim() || isChanging}
              className="px-4 py-2 bg-digital-orange-1 text-white rounded-lg hover:bg-digital-orange-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {isChanging ? (
                <>
                  <RefreshCw size={16} className="animate-spin mr-2" />
                  {t('recommendationExplanation.changing')}
                </>
              ) : (
                <>
                  <User size={16} className="mr-2" />
                  {t('recommendationExplanation.changeButton')}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}