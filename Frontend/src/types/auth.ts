export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  emailVerified: boolean;
  authProvider: 'email' | 'google' | 'facebook';
  subscriptionTier: 'free' | 'access';
  subscriptionStatus: 'active' | 'canceled' | 'past_due' | 'unpaid';
  stripeCustomerId?: string;
  freeTrialsRemaining: number;
  createdAt: Date;
  lastActiveAt: Date;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  notifications: boolean;
  emailUpdates: boolean;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  displayName?: string;
}