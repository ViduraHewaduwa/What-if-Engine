import { loadStripe } from '@stripe/stripe-js';

// Stripe publishable key (test key provided)
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51SxUAY0Itum84c0AXz5dMU0y5CJOSPu88aT3XwHKXLFOISvhZomykY5spin3L6qgDxbJaB52dS2HoEzXPjDNS1nG002HlBYlHN';

// Initialize Stripe
export const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

// Stripe configuration
export const stripeConfig = {
  publishableKey: STRIPE_PUBLISHABLE_KEY,
  // Google Pay configuration
  googlePay: {
    merchantId: 'what-if-engine', // Replace with actual merchant ID
    merchantName: 'What If Engine',
    countryCode: 'US',
    currencyCode: 'USD',
  },
  // Subscription configuration
  subscription: {
    priceId: 'price_1234567890', // Replace with actual price ID from Stripe Dashboard
    trialPeriodDays: 0, // No trial period, users get 3 free scenarios instead
  },
} as const;

export type StripeConfig = typeof stripeConfig;