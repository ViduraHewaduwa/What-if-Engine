import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  signInWithPopup,
  onAuthStateChanged,
  deleteUser
} from 'firebase/auth';
import type { User as FirebaseUser, UserCredential } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { auth, db, googleProvider, facebookProvider, isFirebaseConfigured } from '../config/firebase';
import type { User, UserPreferences } from '../types/auth';

interface AuthResponse {
  user: User;
  isNewUser: boolean;
}

// Helper function to convert Firebase user to our User type
const createUserProfile = (firebaseUser: FirebaseUser, additionalData?: Partial<User>): User => {
  const defaultPreferences: UserPreferences = {
    theme: 'dark',
    notifications: true,
    emailUpdates: false
  };

  return {
    id: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: firebaseUser.displayName || '',
    photoURL: firebaseUser.photoURL || '',
    emailVerified: firebaseUser.emailVerified,
    authProvider: 'email', // Will be overridden for social logins
    subscriptionTier: 'free',
    subscriptionStatus: 'active',
    freeTrialsRemaining: 3,
    createdAt: new Date(),
    lastActiveAt: new Date(),
    preferences: defaultPreferences,
    ...additionalData
  };
};

// Helper function to handle Firebase auth errors
const handleAuthError = (error: any): string => {
  console.error('Firebase Auth Error:', error);
  
  if (error.code) {
    switch (error.code) {
      case 'auth/user-not-found':
        return 'No account found with this email address';
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password';
      case 'auth/invalid-email':
        return 'Invalid email address';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters';
      case 'auth/popup-closed-by-user':
        return 'Sign in was cancelled';
      case 'auth/popup-blocked':
        return 'Popup was blocked. Please allow popups and try again';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection';
      case 'permission-denied':
        return 'Access denied. Please try signing in again';
      default:
        return error.message || 'An error occurred during authentication';
    }
  }
  
  return error.message || 'An unknown error occurred';
};

// Email/Password Authentication
export const signInWithEmail = async (email: string, password: string): Promise<AuthResponse> => {
  try {
    if (!isFirebaseConfigured()) {
      throw new Error('Firebase is not properly configured');
    }

    const userCredential: UserCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    const userProfile = await loadUserProfile(user.uid);
    
    // Update last active time
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        lastActiveAt: serverTimestamp()
      });
    } catch (updateError) {
      console.warn('Failed to update last active time:', updateError);
      // Don't fail the login for this
    }

    return {
      user: userProfile,
      isNewUser: false
    };
  } catch (error: unknown) {
    throw new Error(handleAuthError(error));
  }
};

export const registerWithEmail = async (
  email: string, 
  password: string, 
  displayName?: string
): Promise<AuthResponse> => {
  try {
    if (!isFirebaseConfigured()) {
      throw new Error('Firebase is not properly configured');
    }

    const userCredential: UserCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update profile if displayName provided
    if (displayName) {
      try {
        await updateProfile(user, { displayName });
      } catch (profileError) {
        console.warn('Failed to update profile:', profileError);
        // Don't fail registration for this
      }
    }

    // Create user profile in Firestore
    const userProfile = createUserProfile(user, {
      displayName: displayName || '',
      authProvider: 'email'
    });

    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...userProfile,
        createdAt: serverTimestamp(),
        lastActiveAt: serverTimestamp()
      });
    } catch (firestoreError) {
      console.error('Failed to create user profile in Firestore:', firestoreError);
      // Still return the user profile even if Firestore fails
    }

    return {
      user: userProfile,
      isNewUser: true
    };
  } catch (error: unknown) {
    throw new Error(handleAuthError(error));
  }
};

// Social Authentication
export const signInWithGoogle = async (): Promise<AuthResponse> => {
  try {
    if (!isFirebaseConfigured()) {
      throw new Error('Firebase is not properly configured');
    }

    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if user exists in Firestore
    let userDoc;
    let isNewUser = true;
    
    try {
      userDoc = await getDoc(doc(db, 'users', user.uid));
      isNewUser = !userDoc.exists();
    } catch (firestoreError) {
      console.warn('Failed to check existing user in Firestore:', firestoreError);
      // Continue with creating new user profile
    }

    const userProfile = createUserProfile(user, {
      authProvider: 'google',
      ...(isNewUser ? {} : userDoc?.data())
    });

    // Try to save/update user profile in Firestore
    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...userProfile,
        ...(isNewUser ? { createdAt: serverTimestamp() } : {}),
        lastActiveAt: serverTimestamp()
      }, { merge: true });
    } catch (firestoreError) {
      console.warn('Failed to save user profile to Firestore:', firestoreError);
      // Continue with authentication even if Firestore fails
    }

    return {
      user: userProfile,
      isNewUser
    };
  } catch (error: unknown) {
    throw new Error(handleAuthError(error));
  }
};

export const signInWithFacebook = async (): Promise<AuthResponse> => {
  try {
    if (!isFirebaseConfigured()) {
      throw new Error('Firebase is not properly configured');
    }

    const result = await signInWithPopup(auth, facebookProvider);
    const user = result.user;
    
    // Check if user exists in Firestore
    let userDoc;
    let isNewUser = true;
    
    try {
      userDoc = await getDoc(doc(db, 'users', user.uid));
      isNewUser = !userDoc.exists();
    } catch (firestoreError) {
      console.warn('Failed to check existing user in Firestore:', firestoreError);
      // Continue with creating new user profile
    }

    const userProfile = createUserProfile(user, {
      authProvider: 'facebook',
      ...(isNewUser ? {} : userDoc?.data())
    });

    // Try to save/update user profile in Firestore
    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...userProfile,
        ...(isNewUser ? { createdAt: serverTimestamp() } : {}),
        lastActiveAt: serverTimestamp()
      }, { merge: true });
    } catch (firestoreError) {
      console.warn('Failed to save user profile to Firestore:', firestoreError);
      // Continue with authentication even if Firestore fails
    }

    return {
      user: userProfile,
      isNewUser
    };
  } catch (error: unknown) {
    throw new Error(handleAuthError(error));
  }
};

// User Profile Management
export const loadUserProfile = async (uid: string): Promise<User> => {
  try {
    console.log('Attempting to load user profile for uid:', uid);
    
    if (!auth.currentUser) {
      throw new Error('No authenticated user');
    }
    
    // Add retry logic with exponential backoff
    let retries = 3;
    let delay = 1000;
    
    while (retries > 0) {
      try {
        const userDoc = await getDoc(doc(db, 'users', uid));
        
        if (!userDoc.exists()) {
          console.log('User profile does not exist, creating new one');
          // Create user profile if it doesn't exist
          const newProfile = createUserProfile(auth.currentUser, {
            authProvider: 'email'
          });
          
          try {
            await setDoc(doc(db, 'users', uid), {
              ...newProfile,
              createdAt: serverTimestamp(),
              lastActiveAt: serverTimestamp()
            });
            console.log('Created new user profile successfully');
          } catch (createError) {
            console.warn('Failed to create user profile in Firestore:', createError);
            // Return the profile even if we can't save it
          }
          
          return newProfile;
        }
        
        console.log('Loaded existing user profile');
        const data = userDoc.data();
        return {
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          lastActiveAt: data.lastActiveAt?.toDate() || new Date()
        } as User;
      } catch (retryError: any) {
        retries--;
        console.log(`Retry attempt ${4 - retries} failed:`, retryError);
        
        if (retries === 0) {
          // If all retries failed, create a fallback profile
          console.warn('All retries failed, creating fallback profile');
          return createUserProfile(auth.currentUser!, {
            authProvider: 'email'
          });
        }
        
        // Wait before retrying with exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2;
      }
    }
    
    // This should never be reached, but just in case
    throw new Error('All retries failed');
  } catch (error: unknown) {
    console.error('Error loading user profile:', error);
    
    // Create a fallback profile if we have an authenticated user
    if (auth.currentUser) {
      console.log('Creating fallback profile for authenticated user');
      return createUserProfile(auth.currentUser, {
        authProvider: 'email'
      });
    }
    
    throw new Error(handleAuthError(error));
  }
};

export const updateUserProfile = async (uid: string, updates: Partial<User>): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      ...updates,
      lastActiveAt: serverTimestamp()
    });
  } catch (error: unknown) {
    console.error('Error updating user profile:', error);
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error('Failed to update user profile');
  }
};

// Password Reset
export const resetPassword = async (email: string): Promise<void> => {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error: unknown) {
    console.error('Password reset error:', error);
    if (error instanceof Error) {
      if (error.message.includes('user-not-found')) {
        throw new Error('No account found with this email address');
      } else if (error.message.includes('invalid-email')) {
        throw new Error('Invalid email address');
      }
      throw new Error(error.message);
    }
    throw new Error('Failed to send password reset email');
  }
};

// Delete Account
export const deleteAccount = async (): Promise<void> => {
  try {
    if (!auth.currentUser) {
      throw new Error('No user is currently signed in');
    }

    const uid = auth.currentUser.uid;
    
    // Delete user document from Firestore
    await deleteDoc(doc(db, 'users', uid));
    
    // Delete Firebase Auth user
    await deleteUser(auth.currentUser);
  } catch (error: unknown) {
    console.error('Delete account error:', error);
    if (error instanceof Error) {
      if (error.message.includes('requires-recent-login')) {
        throw new Error('Please sign in again before deleting your account');
      }
      throw new Error(error.message);
    }
    throw new Error('Failed to delete account');
  }
};

// Sign Out
export const signOutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error: unknown) {
    console.error('Sign out error:', error);
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error('Failed to sign out');
  }
};

// Auth State Listener
export const onAuthStateChange = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// Export types
export type { User, AuthResponse };