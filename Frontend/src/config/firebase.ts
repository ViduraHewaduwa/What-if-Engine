import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBc4qwYS_en2-Z8tGKJZw-XSPxv5ygbD7g",
  authDomain: "what-if-engine.firebaseapp.com",
  projectId: "what-if-engine",
  storageBucket: "what-if-engine.firebasestorage.app",
  messagingSenderId: "920674283908",
  appId: "1:920674283908:web:4f23f6b3aa05a91a652dd1",
  measurementId: "G-2ZSY8R76G6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

// Initialize Auth Providers
export const googleProvider = new GoogleAuthProvider();
export const facebookProvider = new FacebookAuthProvider();

// Configure providers
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

facebookProvider.setCustomParameters({
  display: 'popup'
});

// Helper function to check if Firebase is properly configured
export const isFirebaseConfigured = () => {
  return !!(
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId
  );
};

// Health check for Firebase services
export const checkFirebaseHealth = () => {
  try {
    return {
      configured: isFirebaseConfigured(),
      auth: !!auth,
      db: !!db,
      error: null
    };
  } catch (error) {
    return {
      configured: false,
      auth: false,
      db: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export default app;
