import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePayment } from '../../context/PaymentContext';
import { SubscriptionUpgrade } from '../payment/SubscriptionUpgrade';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { subscription } = usePayment();
  const [showUpgrade, setShowUpgrade] = useState(false);

  if (!user) return null;

  // Show upgrade modal if user has no trials left and no active subscription
  const shouldShowUpgradePrompt = user.freeTrialsRemaining === 0 && 
    (!subscription || subscription.status !== 'active');

  if (showUpgrade) {
    return (
      <div className="container-center section-spacing">
        <SubscriptionUpgrade
          onSuccess={() => setShowUpgrade(false)}
          onCancel={() => setShowUpgrade(false)}
        />
      </div>
    );
  }

  return (
    <div className="container-center section-spacing">
      <div className="center-content margin-section">
        <h1 className="text-3xl font-bold mb-2 typewriter-reveal">
          Welcome back, {user.displayName || user.email}
        </h1>
        <p className="text-secondary">
          Ready to explore alternative timelines?
        </p>
      </div>

      <div className="card-grid margin-section">
        {/* Subscription Status Card */}
        <div className="glass-surface card-content">
          <div className="flex-between mb-4 w-full">
            <h3 className="text-lg font-semibold">Subscription</h3>
            <div className={`px-3 py-1 rounded-full text-xs font-medium flex-center ${
              subscription?.status === 'active' 
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                : 'bg-glass-bg text-text-secondary'
            }`}>
              {subscription?.status === 'active' ? 'Premium Access' : 'Free Tier'}
            </div>
          </div>
          
          {subscription?.status === 'active' ? (
            <div className="center-content gap-generous">
              <p className="text-secondary text-sm">
                Unlimited scenarios and advanced features
              </p>
              <p className="text-xs text-secondary">
                Status: {subscription.status}
              </p>
            </div>
          ) : (
            <div className="center-content gap-generous">
              <p className="text-secondary text-sm">
                You have <strong>{user.freeTrialsRemaining}</strong> free scenarios remaining
              </p>
              {shouldShowUpgradePrompt ? (
                <button 
                  onClick={() => setShowUpgrade(true)}
                  className="btn-primary interactive-element"
                >
                  Upgrade to Premium
                </button>
              ) : (
                <button 
                  onClick={() => setShowUpgrade(true)}
                  className="btn-secondary interactive-element"
                >
                  Upgrade to Premium
                </button>
              )}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="glass-surface card-content">
          <h3 className="text-lg font-semibold mb-4">Your Journey</h3>
          <div className="gap-generous w-full flex flex-col">
            <div className="flex-between">
              <span className="text-secondary">Scenarios Created</span>
              <span className="font-medium">0</span>
            </div>
            <div className="flex-between">
              <span className="text-secondary">Insights Generated</span>
              <span className="font-medium">0</span>
            </div>
            <div className="flex-between">
              <span className="text-secondary">Patterns Identified</span>
              <span className="font-medium">0</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-surface card-content">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="gap-generous w-full flex flex-col">
            <button className="btn-primary interactive-element w-full">
              Create New Scenario
            </button>
            <button className="btn-secondary interactive-element w-full">
              View Past Scenarios
            </button>
            <button className="btn-secondary interactive-element w-full">
              Explore Patterns
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-surface card-content margin-section">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="center-content padding-generous">
          <div className="w-16 h-16 mb-4 rounded-full bg-glass-bg flex-center">
            <svg className="w-8 h-8 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-secondary">No scenarios created yet</p>
          <p className="text-sm text-secondary mt-1">
            Create your first scenario to start exploring alternative timelines
          </p>
        </div>
      </div>
    </div>
  );
};