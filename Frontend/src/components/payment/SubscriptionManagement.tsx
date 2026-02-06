import React, { useState } from 'react';
import { usePayment } from '../../context/PaymentContext';
import { useAuth } from '../../context/AuthContext';

export const SubscriptionManagement: React.FC = () => {
  const { user } = useAuth();
  const { 
    subscription, 
    paymentMethods, 
    cancelSubscription, 
    deletePaymentMethod,
    loading, 
    error 
  } = usePayment();
  
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCancelSubscription = async () => {
    if (!subscription) return;

    try {
      setIsProcessing(true);
      await cancelSubscription(subscription.id, true);
      setShowCancelConfirm(false);
    } catch (err) {
      console.error('Failed to cancel subscription:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeletePaymentMethod = async (paymentMethodId: string) => {
    try {
      await deletePaymentMethod(paymentMethodId);
    } catch (err) {
      console.error('Failed to delete payment method:', err);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-400';
      case 'canceled':
        return 'text-yellow-400';
      case 'past_due':
      case 'unpaid':
        return 'text-red-400';
      default:
        return 'text-secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'canceled':
        return 'Canceled';
      case 'past_due':
        return 'Past Due';
      case 'unpaid':
        return 'Unpaid';
      case 'incomplete':
        return 'Incomplete';
      default:
        return status;
    }
  };

  if (!user) {
    return (
      <div className="glass-surface card-content">
        <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
        <p className="text-secondary">
          Please sign in to manage your subscription.
        </p>
      </div>
    );
  }

  return (
    <div className="container-center section-spacing">
      <div className="center-content margin-section">
        <h1 className="text-3xl font-bold mb-2 typewriter-reveal">
          Subscription Management
        </h1>
        <p className="text-secondary">
          Manage your subscription and payment methods
        </p>
      </div>

      {/* Current Subscription */}
      <div className="glass-surface card-content margin-section">
        <h2 className="text-xl font-semibold mb-4">Current Subscription</h2>
        
        {subscription ? (
          <div className="gap-generous">
            <div className="flex-between">
              <span className="text-secondary">Plan</span>
              <span className="font-medium capitalize">{subscription.tier} Access</span>
            </div>
            
            <div className="flex-between">
              <span className="text-secondary">Status</span>
              <span className={`font-medium ${getStatusColor(subscription.status)}`}>
                {getStatusText(subscription.status)}
              </span>
            </div>
            
            <div className="flex-between">
              <span className="text-secondary">Current Period</span>
              <span className="font-medium">
                {formatDate(subscription.currentPeriodStart)} - {formatDate(subscription.currentPeriodEnd)}
              </span>
            </div>
            
            {subscription.cancelAtPeriodEnd && (
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <div>
                    <h4 className="font-semibold text-yellow-400">Subscription Ending</h4>
                    <p className="text-sm text-secondary mt-1">
                      Your subscription will end on {formatDate(subscription.currentPeriodEnd)}. 
                      You'll be downgraded to the free tier with 3 scenario limit.
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {subscription.status === 'active' && !subscription.cancelAtPeriodEnd && (
              <div className="center-content">
                <button
                  onClick={() => setShowCancelConfirm(true)}
                  disabled={loading}
                  className="btn-secondary interactive-element text-red-400 border-red-400/20 hover:border-red-400/40"
                >
                  Cancel Subscription
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="center-content padding-generous">
            <div className="w-16 h-16 mb-4 rounded-full bg-glass-bg flex-center">
              <svg className="w-8 h-8 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <p className="text-secondary">No active subscription</p>
            <p className="text-sm text-secondary mt-1">
              You're currently on the free tier with {user.freeTrialsRemaining} scenarios remaining
            </p>
          </div>
        )}
      </div>

      {/* Payment Methods */}
      <div className="glass-surface card-content margin-section">
        <h2 className="text-xl font-semibold mb-4">Payment Methods</h2>
        
        {paymentMethods.length > 0 ? (
          <div className="gap-generous">
            {paymentMethods.map((method) => (
              <div key={method.id} className="flex-between p-4 bg-glass-bg rounded-lg border border-subtle">
                <div className="flex items-center gap-3">
                  {method.type === 'card' && method.card && (
                    <>
                      <div className="w-10 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded flex items-center justify-center">
                        <span className="text-xs font-bold text-white">
                          {method.card.brand.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">
                          •••• •••• •••• {method.card.last4}
                        </p>
                        <p className="text-sm text-secondary">
                          Expires {method.card.expMonth.toString().padStart(2, '0')}/{method.card.expYear}
                        </p>
                      </div>
                    </>
                  )}
                  
                  {method.type === 'google_pay' && (
                    <>
                      <div className="w-10 h-6 bg-black rounded flex items-center justify-center">
                        <span className="text-xs font-bold text-white">GP</span>
                      </div>
                      <div>
                        <p className="font-medium">Google Pay</p>
                        <p className="text-sm text-secondary">
                          Added {formatDate(method.createdAt)}
                        </p>
                      </div>
                    </>
                  )}
                  
                  {method.isDefault && (
                    <span className="px-2 py-1 bg-accent-blue/20 text-accent-blue text-xs rounded-full">
                      Default
                    </span>
                  )}
                </div>
                
                <button
                  onClick={() => handleDeletePaymentMethod(method.id)}
                  disabled={loading}
                  className="text-red-400 hover:text-red-300 transition-colors p-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="center-content padding-generous">
            <div className="w-16 h-16 mb-4 rounded-full bg-glass-bg flex-center">
              <svg className="w-8 h-8 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <p className="text-secondary">No payment methods saved</p>
          </div>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="glass-surface card-content max-w-md">
            <h3 className="text-xl font-semibold mb-4">Cancel Subscription?</h3>
            <p className="text-secondary mb-6">
              Your subscription will remain active until {subscription && formatDate(subscription.currentPeriodEnd)}. 
              After that, you'll be downgraded to the free tier with 3 scenario limit.
            </p>
            
            <div className="form-row">
              <button
                onClick={() => setShowCancelConfirm(false)}
                disabled={isProcessing}
                className="btn-secondary interactive-element"
              >
                Keep Subscription
              </button>
              
              <button
                onClick={handleCancelSubscription}
                disabled={isProcessing}
                className="btn-primary interactive-element bg-red-500 hover:bg-red-600"
              >
                {isProcessing ? (
                  <>
                    <div className="spinner mr-2" />
                    Canceling...
                  </>
                ) : (
                  'Cancel Subscription'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-text margin-section">
          {error.message}
        </div>
      )}
    </div>
  );
};