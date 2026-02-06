import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured, checkFirebaseHealth } from '../config/firebase';
import {
  signInWithEmail,
  registerWithEmail,
  signInWithGoogle,
  signInWithFacebook,
  signOutUser,
  resetPassword,
  loadUserProfile,
  deleteAccount
} from '../services/authService';
import type { AuthState, LoginCredentials, RegisterCredentials } from '../types/auth';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithFacebook: () => Promise<void>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const initializeAuth = async () => {
      // Check Firebase configuration first
      const health = checkFirebaseHealth();
      
      if (!health.configured) {
        setAuthState({
          user: null,
          loading: false,
          error: 'Authentication service is not configured. Please contact support.'
        });
        return;
      }

      if (!health.auth) {
        setAuthState({
          user: null,
          loading: false,
          error: health.error || 'Authentication service failed to initialize. Please refresh the page.'
        });
        return;
      }

      try {
        // Set up auth state listener with enhanced error handling
        unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          try {
            if (firebaseUser) {
              // Try to get user data with timeout
              const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Request timeout')), 10000)
              );
              
              const userDataPromise = loadUserProfile(firebaseUser.uid);
              const userData = await Promise.race([userDataPromise, timeoutPromise]) as any;
              
              setAuthState({
                user: userData,
                loading: false,
                error: null
              });
            } else {
              setAuthState({
                user: null,
                loading: false,
                error: null
              });
            }
          } catch (error: any) {
            console.error('Authentication error:', error);
            
            // Handle specific error types
            let errorMessage = 'Authentication failed. Please try again.';
            
            if (error.message.includes('timeout')) {
              errorMessage = 'Connection timeout. Please check your internet connection.';
            } else if (error.message.includes('permissions')) {
              errorMessage = 'Access denied. Please contact support.';
            } else if (error.message.includes('network')) {
              errorMessage = 'Network error. Please check your connection and try again.';
            }
            
            setAuthState({
              user: null,
              loading: false,
              error: errorMessage
            });
          }
        });
      } catch (error: any) {
        console.error('Firebase auth listener setup failed:', error);
        setAuthState({
          user: null,
          loading: false,
          error: 'Authentication service is temporarily unavailable. Please try again later.'
        });
      }
    };

    initializeAuth();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await signInWithEmail(credentials.email, credentials.password);
      // State will be updated via onAuthStateChanged callback
    } catch (error: any) {
      setAuthState({
        user: null,
        loading: false,
        error: error.message
      });
      throw error;
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await registerWithEmail(credentials.email, credentials.password, credentials.displayName);
      // State will be updated via onAuthStateChanged callback
    } catch (error: any) {
      setAuthState({
        user: null,
        loading: false,
        error: error.message
      });
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await signInWithGoogle();
      // State will be updated via onAuthStateChanged callback
    } catch (error: any) {
      setAuthState({
        user: null,
        loading: false,
        error: error.message
      });
      throw error;
    }
  };

  const loginWithFacebook = async () => {
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await signInWithFacebook();
      // State will be updated via onAuthStateChanged callback
    } catch (error: any) {
      setAuthState({
        user: null,
        loading: false,
        error: error.message
      });
      throw error;
    }
  };

  const logout = async () => {
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await signOutUser();
      // State will be updated via onAuthStateChanged callback
    } catch (error: any) {
      setAuthState(prev => ({
        ...prev,
        loading: false,
        error: error.message
      }));
      throw error;
    }
  };

  const sendPasswordReset = async (email: string) => {
    try {
      await resetPassword(email);
    } catch (error: any) {
      setAuthState(prev => ({
        ...prev,
        error: error.message
      }));
      throw error;
    }
  };

  const deleteAccount = async () => {
    try {
      if (!authState.user) throw new Error('No user logged in');
      
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await deleteAccount();
      // State will be updated via onAuthStateChanged callback
    } catch (error: any) {
      setAuthState(prev => ({
        ...prev,
        loading: false,
        error: error.message
      }));
      throw error;
    }
  };

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    loginWithGoogle,
    loginWithFacebook,
    logout,
    sendPasswordReset,
    deleteAccount
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};