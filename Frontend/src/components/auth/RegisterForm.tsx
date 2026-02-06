import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import type { RegisterCredentials } from '../../types/auth';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitchToLogin }) => {
  const { register, loginWithGoogle, loginWithFacebook, loading, error } = useAuth();
  const [credentials, setCredentials] = useState<RegisterCredentials>({
    email: '',
    password: '',
    displayName: ''
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string>('');
  const [showEmailVerification, setShowEmailVerification] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError('');

    if (!credentials.email || !credentials.password || !credentials.displayName) {
      setLocalError('Please fill in all fields');
      return;
    }

    if (credentials.password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    if (credentials.password.length < 6) {
      setLocalError('Password must be at least 6 characters long');
      return;
    }

    try {
      await register(credentials);
      setShowEmailVerification(true);
    } catch (error: any) {
      setLocalError(error.message);
    }
  };

  const handleGoogleLogin = async () => {
    setLocalError('');
    try {
      await loginWithGoogle();
    } catch (error: any) {
      setLocalError(error.message);
    }
  };

  const handleFacebookLogin = async () => {
    setLocalError('');
    try {
      await loginWithFacebook();
    } catch (error: any) {
      setLocalError(error.message);
    }
  };

  if (showEmailVerification) {
    return (
      <div className="glass-surface p-8 w-full max-w-md mx-auto text-center">
        <div className="mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent-gradient flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2">Check Your Email</h2>
          <p className="text-secondary">
            We've sent a verification link to <strong>{credentials.email}</strong>
          </p>
        </div>
        
        <p className="text-sm text-secondary mb-6">
          Please check your email and click the verification link to activate your account.
        </p>

        <button
          onClick={onSwitchToLogin}
          className="btn-primary interactive-element"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="glass-surface p-8 w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2 typewriter-reveal">
          Create Account
        </h1>
        <p className="text-secondary">
          Start your journey with What If Engine
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full">
        <div className="form-group">
          <label htmlFor="displayName" className="block text-sm font-medium mb-2">
            Full Name
          </label>
          <input
            id="displayName"
            type="text"
            value={credentials.displayName}
            onChange={(e) => setCredentials(prev => ({ ...prev, displayName: e.target.value }))}
            className="input-field"
            placeholder="Enter your full name"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="email" className="block text-sm font-medium mb-2">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={credentials.email}
            onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
            className="input-field"
            placeholder="Enter your email"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password" className="block text-sm font-medium mb-2">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={credentials.password}
            onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
            className="input-field"
            placeholder="Create a password (min. 6 characters)"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input-field"
            placeholder="Confirm your password"
            disabled={loading}
          />
        </div>

        {(error || localError) && (
          <div className="error-text">
            {localError || error}
          </div>
        )}

        <div className="form-group">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full interactive-element flex-center"
          >
            {loading ? (
              <div className="spinner mr-2" />
            ) : null}
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </div>
      </form>

      <div className="section-spacing-sm">
        <div className="relative flex-center">
          <div className="absolute inset-0 flex-center">
            <div className="w-full border-t border-subtle"></div>
          </div>
          <div className="relative flex-center text-sm">
            <span className="px-4 bg-primary text-secondary">Or continue with</span>
          </div>
        </div>

        <div className="form-row mt-6">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="btn-secondary interactive-element flex-center"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </button>

          <button
            onClick={handleFacebookLogin}
            disabled={loading}
            className="btn-secondary interactive-element flex-center"
          >
            <svg className="w-5 h-5 mr-2" fill="#1877f2" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Facebook
          </button>
        </div>
      </div>

      <div className="center-content">
        <p className="text-secondary">
          Already have an account?{' '}
          <button
            onClick={onSwitchToLogin}
            className="text-accent-blue hover:text-accent-purple transition-colors font-medium"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};