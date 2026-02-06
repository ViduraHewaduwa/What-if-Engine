import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

export const UserMenu: React.FC = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 p-2 rounded-full glass-surface interactive-element"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName || 'User'}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-accent-gradient flex items-center justify-center text-white font-medium">
            {(user.displayName || user.email).charAt(0).toUpperCase()}
          </div>
        )}
        <span className="hidden md:block text-sm font-medium">
          {user.displayName || user.email}
        </span>
        <svg 
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 glass-surface border border-subtle rounded-lg shadow-lg z-50 typewriter-reveal">
          <div className="p-4 border-b border-subtle">
            <div className="flex items-center space-x-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-accent-gradient flex items-center justify-center text-white font-medium">
                  {(user.displayName || user.email).charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {user.displayName || 'User'}
                </p>
                <p className="text-xs text-secondary truncate">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

          <div className="p-2">
            <div className="px-3 py-2 mb-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-secondary">Subscription</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  user.subscriptionTier === 'access' 
                    ? 'bg-accent-gradient text-white' 
                    : 'bg-glass-bg text-text-secondary'
                }`}>
                  {user.subscriptionTier === 'access' ? 'Premium Access' : 'Free'}
                </span>
              </div>
              {user.subscriptionTier === 'free' && (
                <div className="mt-1">
                  <span className="text-xs text-secondary">
                    {user.freeTrialsRemaining} trials remaining
                  </span>
                </div>
              )}
            </div>

            <button className="w-full text-left px-3 py-2 text-sm hover:bg-glass-bg rounded-md transition-colors interactive-element">
              Account Settings
            </button>
            
            <button className="w-full text-left px-3 py-2 text-sm hover:bg-glass-bg rounded-md transition-colors interactive-element">
              Subscription Management
            </button>
            
            {user.subscriptionTier === 'free' && (
              <button className="w-full text-left px-3 py-2 text-sm text-accent-blue hover:bg-glass-bg rounded-md transition-colors interactive-element">
                Upgrade to Premium
              </button>
            )}
            
            <button className="w-full text-left px-3 py-2 text-sm hover:bg-glass-bg rounded-md transition-colors interactive-element">
              Help & Support
            </button>
            
            <hr className="my-2 border-subtle" />
            
            <button 
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-glass-bg rounded-md transition-colors interactive-element"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};