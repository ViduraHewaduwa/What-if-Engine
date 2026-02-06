import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import type { Stripe } from '@stripe/stripe-js';
import { stripePromise } from '../config/stripe';
import { PaymentService, getPaymentService } from '../services/paymentService';
import type { 
  Subscription, 
  PaymentMethod, 
  SubscriptionPlan, 
  PaymentError,
  SubscriptionCreateRequest 
} from '../types/payment';
import { useAuth } from './AuthContext';

interface PaymentContextType {
  // State
  subscription: Subscription | null;
  paymentMethods: PaymentMethod[];
  subscriptionPlans: SubscriptionPlan[];
  loading: boolean;
  error: PaymentError | null;
  
  // Actions
  createSubscription: (request: SubscriptionCreateRequest) => Promise<void>;
  cancelSubscription: (subscriptionId: string, cancelAtPeriodEnd?: boolean) => Promise<void>;
  refreshSubscription: () => Promise<void>;
  refreshPaymentMethods: () => Promise<void>;
  deletePaymentMethod: (paymentMethodId: string) => Promise<void>;
  clearError: () => void;
  
  // Services
  paymentService: PaymentService | null;
  stripe: Stripe | null;
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

interface PaymentProviderProps {
  children: ReactNode;
}

export const PaymentProvider: React.FC<PaymentProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [paymentService, setPaymentService] = useState<PaymentService | null>(null);
  
  // State
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<PaymentError | null>(null);

  // Initialize Stripe
  useEffect(() => {
    const initializeStripe = async () => {
      try {
        const stripeInstance = await stripePromise;
        setStripe(stripeInstance);
        
        if (stripeInstance) {
          const service = getPaymentService(stripeInstance);
          setPaymentService(service);
        }
      } catch (err) {
        console.error('Failed to initialize Stripe:', err);
        setError({
          code: 'stripe_initialization_error',
          message: 'Failed to initialize payment system',
          type: 'api_error',
        });
      }
    };

    initializeStripe();
  }, []);

  // Load subscription plans on mount
  useEffect(() => {
    if (paymentService) {
      loadSubscriptionPlans();
    }
  }, [paymentService]);

  // Load user data when authenticated
  useEffect(() => {
    if (user && paymentService) {
      refreshSubscription();
      refreshPaymentMethods();
    } else {
      // Clear data when user logs out
      setSubscription(null);
      setPaymentMethods([]);
    }
  }, [user, paymentService]);

  const loadSubscriptionPlans = async () => {
    if (!paymentService) return;

    try {
      setLoading(true);
      const plans = await paymentService.getSubscriptionPlans();
      setSubscriptionPlans(plans);
    } catch (err) {
      console.error('Failed to load subscription plans:', err);
      setError(err as PaymentError);
    } finally {
      setLoading(false);
    }
  };

  const createSubscription = async (request: SubscriptionCreateRequest) => {
    if (!paymentService) {
      throw new Error('Payment service not initialized');
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await paymentService.createSubscription(request);
      setSubscription(result.subscription);
      
      // Refresh payment methods to include the new one
      await refreshPaymentMethods();
    } catch (err) {
      const paymentError = err as PaymentError;
      setError(paymentError);
      throw paymentError;
    } finally {
      setLoading(false);
    }
  };

  const cancelSubscription = async (subscriptionId: string, cancelAtPeriodEnd: boolean = true) => {
    if (!paymentService) {
      throw new Error('Payment service not initialized');
    }

    try {
      setLoading(true);
      setError(null);
      
      const updatedSubscription = await paymentService.cancelSubscription(subscriptionId, cancelAtPeriodEnd);
      setSubscription(updatedSubscription);
    } catch (err) {
      const paymentError = err as PaymentError;
      setError(paymentError);
      throw paymentError;
    } finally {
      setLoading(false);
    }
  };

  const refreshSubscription = async () => {
    if (!paymentService || !user) return;

    try {
      setLoading(true);
      const currentSubscription = await paymentService.getCurrentSubscription();
      setSubscription(currentSubscription);
    } catch (err) {
      console.error('Failed to refresh subscription:', err);
      setError(err as PaymentError);
    } finally {
      setLoading(false);
    }
  };

  const refreshPaymentMethods = async () => {
    if (!paymentService || !user) return;

    try {
      const methods = await paymentService.getPaymentMethods();
      setPaymentMethods(methods);
    } catch (err) {
      console.error('Failed to refresh payment methods:', err);
      setError(err as PaymentError);
    }
  };

  const deletePaymentMethod = async (paymentMethodId: string) => {
    if (!paymentService) {
      throw new Error('Payment service not initialized');
    }

    try {
      setLoading(true);
      setError(null);
      
      await paymentService.deletePaymentMethod(paymentMethodId);
      
      // Remove from local state
      setPaymentMethods(prev => prev.filter(pm => pm.id !== paymentMethodId));
    } catch (err) {
      const paymentError = err as PaymentError;
      setError(paymentError);
      throw paymentError;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value: PaymentContextType = {
    // State
    subscription,
    paymentMethods,
    subscriptionPlans,
    loading,
    error,
    
    // Actions
    createSubscription,
    cancelSubscription,
    refreshSubscription,
    refreshPaymentMethods,
    deletePaymentMethod,
    clearError,
    
    // Services
    paymentService,
    stripe,
  };

  return (
    <PaymentContext.Provider value={value}>
      <Elements stripe={stripePromise}>
        {children}
      </Elements>
    </PaymentContext.Provider>
  );
};

export const usePayment = (): PaymentContextType => {
  const context = useContext(PaymentContext);
  if (context === undefined) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};