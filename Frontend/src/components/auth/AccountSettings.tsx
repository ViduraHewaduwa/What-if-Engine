import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export const AccountSettings: React.FC = () => {
  const { user, deleteAccount } = useAuth();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  if (!user) return null;

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      return;
    }

    try {
      setIsDeleting(true);
      await deleteAccount();
      // User will be automatically redirected due to auth state change
    } catch (error: any) {
      console.error('Account deletion failed:', error);
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Account Settings</h1>

      {/* Profile Information */}
      <div className="glass-surface p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-16 h-16 rounded-full"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-accent-gradient flex items-center justify-center text-white font-bold text-xl">
                {(user.displayName || user.email).charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h3 className="font-semibold">{user.displayName || 'User'}</h3>
              <p className="text-secondary">{user.email}</p>
              <p className="text-xs text-secondary">
                Signed up via {user.authProvider}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email Verified</label>
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs ${
                user.emailVerified 
                  ? 'bg-green-500/20 text-green-400' 
                  : 'bg-red-500/20 text-red-400'
              }`}>
                {user.emailVerified ? 'Verified' : 'Not Verified'}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Member Since</label>
              <p className="text-secondary">
                {user.createdAt.toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Information */}
      <div className="glass-surface p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Subscription</h2>
        
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-medium">Current Plan</p>
            <p className="text-secondary text-sm">
              {user.subscriptionTier === 'access' ? 'Premium Access' : 'Free Tier'}
            </p>
          </div>
          <div className={`px-4 py-2 rounded-full text-sm font-medium ${
            user.subscriptionTier === 'access' 
              ? 'bg-accent-gradient text-white' 
              : 'bg-glass-bg text-text-secondary'
          }`}>
            {user.subscriptionTier === 'access' ? 'Premium' : 'Free'}
          </div>
        </div>

        {user.subscriptionTier === 'free' && (
          <div className="mb-4">
            <p className="text-sm text-secondary mb-2">
              Free trials remaining: <strong>{user.freeTrialsRemaining}</strong>
            </p>
            <button className="btn-primary interactive-element">
              Upgrade to Premium
            </button>
          </div>
        )}

        <div className="text-xs text-secondary">
          Status: {user.subscriptionStatus}
        </div>
      </div>

      {/* Preferences */}
      <div className="glass-surface p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Preferences</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-secondary text-sm">Receive updates about your scenarios</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={user.preferences.emailUpdates}
                className="sr-only peer"
                readOnly
              />
              <div className="w-11 h-6 bg-glass-bg peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-blue"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Theme</p>
              <p className="text-secondary text-sm">Currently using dark mode</p>
            </div>
            <div className="px-3 py-1 bg-glass-bg rounded-full text-sm">
              {user.preferences.theme}
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass-surface p-6 border border-red-500/20">
        <h2 className="text-xl font-semibold mb-4 text-red-400">Danger Zone</h2>
        
        <div className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Delete Account</h3>
            <p className="text-secondary text-sm mb-4">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
              >
                Delete Account
              </button>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Type "DELETE" to confirm
                  </label>
                  <input
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    className="input-field max-w-xs"
                    placeholder="DELETE"
                  />
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {isDeleting && <div className="spinner mr-2" />}
                    {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteConfirmText('');
                    }}
                    className="px-4 py-2 bg-glass-bg text-text-primary rounded-lg hover:bg-surface transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};