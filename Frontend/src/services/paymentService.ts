import type { 
  Stripe, 
  StripeCardElement,
  PaymentMethod as StripePaymentMethod,
  PaymentIntent as StripePaymentIntent
} from '@stripe/stripe-js';
import type { 
  PaymentMethod, 
  Subscription, 
  PaymentIntent, 
  SubscriptionCreateRequest,
  SubscriptionUpdateRequest,
  PaymentError,
  GooglePayPaymentData,
  GooglePayConfiguration,
  SubscriptionPlan
} from '../types/payment';
import { stripeConfig } from '../config/stripe';

export class PaymentService {
  private stripe: Stripe | null = null;

  constructor(stripe: Stripe | null) {
    this.stripe = stripe;
  }

  /**
   * Create a subscription with Stripe
   */
  async createSubscription(request: SubscriptionCreateRequest): Promise<{ subscription: Subscription; paymentIntent?: PaymentIntent }> {
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await this.getAuthToken()}`,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create subscription');
      }

      const data = await response.json();
      return {
        subscription: this.mapSubscriptionFromAPI(data.subscription),
        paymentIntent: data.paymentIntent ? this.mapPaymentIntentFromAPI(data.paymentIntent) : undefined,
      };
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Update an existing subscription
   */
  async updateSubscription(request: SubscriptionUpdateRequest): Promise<Subscription> {
    try {
      const response = await fetch(`/api/subscriptions/${request.subscriptionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await this.getAuthToken()}`,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update subscription');
      }

      const data = await response.json();
      return this.mapSubscriptionFromAPI(data.subscription);
    } catch (error) {
      console.error('Error updating subscription:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string, cancelAtPeriodEnd: boolean = true): Promise<Subscription> {
    try {
      const response = await fetch(`/api/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await this.getAuthToken()}`,
        },
        body: JSON.stringify({ cancelAtPeriodEnd }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to cancel subscription');
      }

      const data = await response.json();
      return this.mapSubscriptionFromAPI(data.subscription);
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Get current user's subscription
   */
  async getCurrentSubscription(): Promise<Subscription | null> {
    try {
      const response = await fetch('/api/subscriptions/current', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${await this.getAuthToken()}`,
        },
      });

      if (response.status === 404) {
        return null; // No subscription found
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get subscription');
      }

      const data = await response.json();
      return this.mapSubscriptionFromAPI(data.subscription);
    } catch (error) {
      console.error('Error getting subscription:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Create a payment method from card element
   */
  async createPaymentMethod(cardElement: StripeCardElement): Promise<PaymentMethod> {
    if (!this.stripe) {
      throw new Error('Stripe not initialized');
    }

    try {
      const { error, paymentMethod } = await this.stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (error) {
        throw error;
      }

      if (!paymentMethod) {
        throw new Error('Failed to create payment method');
      }

      return this.mapPaymentMethodFromStripe(paymentMethod);
    } catch (error) {
      console.error('Error creating payment method:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Confirm payment intent
   */
  async confirmPayment(clientSecret: string, paymentMethod: StripePaymentMethod): Promise<PaymentIntent> {
    if (!this.stripe) {
      throw new Error('Stripe not initialized');
    }

    try {
      const { error, paymentIntent } = await this.stripe.confirmCardPayment(clientSecret, {
        payment_method: paymentMethod.id,
      });

      if (error) {
        throw error;
      }

      if (!paymentIntent) {
        throw new Error('Failed to confirm payment');
      }

      return this.mapPaymentIntentFromStripe(paymentIntent);
    } catch (error) {
      console.error('Error confirming payment:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Process Google Pay payment
   */
  async processGooglePayPayment(paymentData: GooglePayPaymentData, amount: number): Promise<PaymentIntent> {
    try {
      const response = await fetch('/api/payments/google-pay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await this.getAuthToken()}`,
        },
        body: JSON.stringify({
          paymentData,
          amount,
          currency: stripeConfig.googlePay.currencyCode,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to process Google Pay payment');
      }

      const data = await response.json();
      return this.mapPaymentIntentFromAPI(data.paymentIntent);
    } catch (error) {
      console.error('Error processing Google Pay payment:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Get Google Pay configuration
   */
  getGooglePayConfiguration(amount: number): GooglePayConfiguration {
    return {
      environment: 'TEST', // Change to 'PRODUCTION' for live
      merchantInfo: {
        merchantId: stripeConfig.googlePay.merchantId,
        merchantName: stripeConfig.googlePay.merchantName,
      },
      allowedPaymentMethods: [
        {
          type: 'CARD',
          parameters: {
            allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
            allowedCardNetworks: ['MASTERCARD', 'VISA', 'AMEX'],
          },
          tokenizationSpecification: {
            type: 'PAYMENT_GATEWAY',
            parameters: {
              gateway: 'stripe',
              gatewayMerchantId: stripeConfig.publishableKey,
            },
          },
        },
      ],
      transactionInfo: {
        totalPriceStatus: 'FINAL',
        totalPrice: (amount / 100).toFixed(2), // Convert cents to dollars
        currencyCode: stripeConfig.googlePay.currencyCode,
        countryCode: stripeConfig.googlePay.countryCode,
      },
    };
  }

  /**
   * Get available subscription plans
   */
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    try {
      const response = await fetch('/api/subscription-plans', {
        method: 'GET',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get subscription plans');
      }

      const data = await response.json();
      return data.plans;
    } catch (error) {
      console.error('Error getting subscription plans:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Get user's payment methods
   */
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      const response = await fetch('/api/payment-methods', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${await this.getAuthToken()}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get payment methods');
      }

      const data = await response.json();
      return data.paymentMethods.map(this.mapPaymentMethodFromAPI);
    } catch (error) {
      console.error('Error getting payment methods:', error);
      throw this.handlePaymentError(error);
    }
  }

  /**
   * Delete a payment method
   */
  async deletePaymentMethod(paymentMethodId: string): Promise<void> {
    try {
      const response = await fetch(`/api/payment-methods/${paymentMethodId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${await this.getAuthToken()}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete payment method');
      }
    } catch (error) {
      console.error('Error deleting payment method:', error);
      throw this.handlePaymentError(error);
    }
  }

  // Private helper methods

  private async getAuthToken(): Promise<string> {
    // For development with mock API, return a mock token
    if (import.meta.env.DEV) {
      return 'mock_auth_token';
    }
    
    // This should integrate with your auth system
    // For now, we'll assume Firebase Auth is being used
    const user = (window as any).firebase?.auth()?.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }
    return await user.getIdToken();
  }

  private mapSubscriptionFromAPI(apiSubscription: any): Subscription {
    return {
      id: apiSubscription.id,
      status: apiSubscription.status,
      tier: apiSubscription.tier,
      currentPeriodStart: new Date(apiSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(apiSubscription.current_period_end * 1000),
      cancelAtPeriodEnd: apiSubscription.cancel_at_period_end,
      priceId: apiSubscription.price_id,
      paymentMethodId: apiSubscription.payment_method_id,
      createdAt: new Date(apiSubscription.created * 1000),
      updatedAt: new Date(apiSubscription.updated * 1000),
    };
  }

  private mapPaymentIntentFromAPI(apiPaymentIntent: any): PaymentIntent {
    return {
      id: apiPaymentIntent.id,
      clientSecret: apiPaymentIntent.client_secret,
      status: apiPaymentIntent.status,
      amount: apiPaymentIntent.amount,
      currency: apiPaymentIntent.currency,
    };
  }

  private mapPaymentIntentFromStripe(stripePaymentIntent: StripePaymentIntent): PaymentIntent {
    return {
      id: stripePaymentIntent.id,
      clientSecret: stripePaymentIntent.client_secret || '',
      status: stripePaymentIntent.status as PaymentIntent['status'],
      amount: stripePaymentIntent.amount,
      currency: stripePaymentIntent.currency,
    };
  }

  private mapPaymentMethodFromStripe(stripePaymentMethod: StripePaymentMethod): PaymentMethod {
    return {
      id: stripePaymentMethod.id,
      type: stripePaymentMethod.type as 'card' | 'google_pay',
      card: stripePaymentMethod.card ? {
        brand: stripePaymentMethod.card.brand,
        last4: stripePaymentMethod.card.last4,
        expMonth: stripePaymentMethod.card.exp_month,
        expYear: stripePaymentMethod.card.exp_year,
      } : undefined,
      isDefault: false, // This would be determined by the backend
      createdAt: new Date(stripePaymentMethod.created * 1000),
    };
  }

  private mapPaymentMethodFromAPI(apiPaymentMethod: any): PaymentMethod {
    return {
      id: apiPaymentMethod.id,
      type: apiPaymentMethod.type,
      card: apiPaymentMethod.card,
      isDefault: apiPaymentMethod.is_default,
      createdAt: new Date(apiPaymentMethod.created_at),
    };
  }

  private handlePaymentError(error: any): PaymentError {
    if (error.type && error.code) {
      // This is already a Stripe error
      return {
        code: error.code,
        message: error.message,
        type: error.type,
        param: error.param,
      };
    }

    // Convert generic error to PaymentError
    return {
      code: 'unknown_error',
      message: error.message || 'An unknown error occurred',
      type: 'api_error',
    };
  }
}

// Export a singleton instance
let paymentServiceInstance: PaymentService | null = null;

export const getPaymentService = (stripe: Stripe | null): PaymentService => {
  if (!paymentServiceInstance) {
    paymentServiceInstance = new PaymentService(stripe);
  }
  return paymentServiceInstance;
};