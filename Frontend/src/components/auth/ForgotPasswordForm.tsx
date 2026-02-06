import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({ onBackToLogin }) => {
  const { sendPasswordReset, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState<string>('');
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!email) {
      setLocalError('Please enter your email address');
      return;
    }

    try {
      await sendPasswordReset(email);
      setEmailSent(true);
    } catch (error: any) {
      setLocalError(error.message);
    }
  };

  if (emailSent) {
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
            We've sent a password reset link to <strong>{email}</strong>
          </p>
        </div>
        
        <p className="text-sm text-secondary mb-6">
          Please check your email and follow the instructions to reset your password.
        </p>

        <div className="form-row">
          <button
            onClick={onBackToLogin}
            className="btn-primary interactive-element"
          >
            Back to Sign In
          </button>
          
          <button
            onClick={() => setEmailSent(false)}
            className="btn-secondary interactive-element"
          >
            Send Another Email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-surface p-8 w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2 typewriter-reveal">
          Reset Password
        </h1>
        <p className="text-secondary">
          Enter your email address and we'll send you a link to reset your password
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full">
        <div className="form-group">
          <label htmlFor="email" className="block text-sm font-medium mb-2">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder="Enter your email address"
            disabled={loading}
          />
        </div>

        {localError && (
          <div className="error-text">
            {localError}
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
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </div>
      </form>

      <div className="center-content">
        <button
          onClick={onBackToLogin}
          className="text-accent-blue hover:text-accent-purple transition-colors font-medium"
        >
          ← Back to Sign In
        </button>
      </div>
    </div>
  );
};