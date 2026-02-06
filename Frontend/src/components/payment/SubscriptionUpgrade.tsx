import React, { useState } from 'react';
import { usePayment } from '../../context/PaymentContext';
import { useAuth } from '../../context/AuthContext';
import { PaymentMethodForm } from './PaymentMethodForm';
import { GooglePayButton } from './GooglePayButton';

interface SubscriptionUpgradeProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const SubscriptionUpgrade: React.FC<SubscriptionUpgradeProps> = ({
  onSuccess,
  onCancel,
}) => {
  const { user } = useAuth();
  const { 
    subscriptionPlans, 
    createSubscription, 
    loading, 
    error, 
    clearError 
  } = usePayment();
  
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'google_pay'>('card');
  const [isProcessing, setIsProcessing] = useState(false);

  // Get the Access tier plan (assuming there's only one premium plan)
  const accessPlan = subscriptionPlans.find(plan => plan.name.toLowerCase().includes('access')) || subscriptionPlans[0];

  const handlePaymentMethodChange = (method: 'card' | 'google_pay') => {
    setPaymentMethod(method);
    clearError();
  };

  const handleCardPaymentSuccess = async (paymentMethodId: string) => {
    if (!accessPlan) return;

    try {
      setIsProcessing(true);
      await createSubscription({
        priceId: accessPlan.id,
        paymentMethodId,
        useGooglePay: false,
      });
      
      onSuccess?.();
    } catch (err) {
      console.error('Card payment failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGooglePaySuccess = async () => {
    if (!accessPlan) return;

    try {
      setIsProcessing(true);
      await createSubscription({
        priceId: accessPlan.id,
        useGooglePay: true,
      });
      
      onSuccess?.();
    } catch (err) {
      console.error('Google Pay payment failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!user) {
    return (
      <div className="glass-surface card-content">
        <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
        <p className="text-secondary mb-6">
          Please sign in to upgrade your subscription.
        </p>
        <button 
          onClick={onCancel}
          className="btn-secondary interactive-element"
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="glass-surface card-content max-w-2xl">
      <div className="center-content mb-8">
        <h2 className="text-3xl font-bold mb-2 typewriter-reveal">
          Upgrade to Premium Access
        </h2>
        <p className="text-secondary">
          Unlock unlimited scenarios and advanced features
        </p>
      </div>

      {/* Plan Selection */}
      {accessPlan && (
        <div className="glass-surface card-content mb-8 border-2 border-accent-blue">
          <div className="flex-between mb-4">
            <div>
              <h3 className="text-xl font-semibold">{accessPlan.name}</h3>
              <p className="text-secondary text-sm">{accessPlan.description}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">
                ${accessPlan.price / 100}
                <span className="text-sm text-secondary">/{accessPlan.interval}</span>
              </div>
            </div>
          </div>
          
          <div className="gap-generous">
            <h4 className="font-semibold mb-2">Features included:</h4>
            <ul className="space-y-2">
              {accessPlan.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <svg className="w-4 h-4 text-accent-blue flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Payment Method Selection */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">Choose Payment Method</h3>
        <div className="form-row">
          <button
            onClick={() => handlePaymentMethodChange('card')}
            className={`btn-secondary interactive-element ${
              paymentMethod === 'card' ? 'border-accent-blue bg-accent-blue/10' : ''
            }`}
          >
            Credit Card
          </button>
          <button
            onClick={() => handlePaymentMethodChange('google_pay')}
            className={`btn-secondary interactive-element ${
              paymentMethod === 'google_pay' ? 'border-accent-blue bg-accent-blue/10' : ''
            }`}
          >
            Google Pay
          </button>
        </div>
      </div>

      {/* Payment Form */}
      {paymentMethod === 'card' && (
        <PaymentMethodForm
          onSuccess={handleCardPaymentSuccess}
          onCancel={onCancel}
          loading={isProcessing || loading}
          submitButtonText="Subscribe Now"
        />
      )}

      {paymentMethod === 'google_pay' && accessPlan && (
        <div className="center-content gap-generous">
          <GooglePayButton
            amount={accessPlan.price}
            onSuccess={handleGooglePaySuccess}
            disabled={isProcessing || loading}
          />
          
          {onCancel && (
            <button
              onClick={onCancel}
              disabled={isProcessing || loading}
              className="btn-secondary interactive-element"
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-text mt-4">
          {error.message}
        </div>
      )}

      {/* Loading State */}
      {(isProcessing || loading) && (
        <div className="center-content mt-4">
          <div className="spinner" />
          <p className="text-secondary text-sm mt-2">
            Processing your subscription...
          </p>
        </div>
      )}

      {/* Security Notice */}
      <div className="mt-8 p-4 bg-glass-bg rounded-lg border border-subtle">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-accent-blue flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <div>
            <h4 className="font-semibold text-sm">Secure Payment</h4>
            <p className="text-xs text-secondary mt-1">
              Your payment information is encrypted and processed securely by Stripe. 
              We never store your card details on our servers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};