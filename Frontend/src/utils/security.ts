// Security utilities for production authentication

export class SecurityUtils {
  // Rate limiting for authentication attempts
  private static attemptCounts = new Map<string, { count: number; lastAttempt: number }>();
  private static readonly MAX_ATTEMPTS = 5;
  private static readonly LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

  // Check if IP/email is rate limited
  static isRateLimited(identifier: string): boolean {
    const now = Date.now();
    const attempts = this.attemptCounts.get(identifier);

    if (!attempts) return false;

    // Reset if lockout period has passed
    if (now - attempts.lastAttempt > this.LOCKOUT_DURATION) {
      this.attemptCounts.delete(identifier);
      return false;
    }

    return attempts.count >= this.MAX_ATTEMPTS;
  }

  // Record authentication attempt
  static recordAttempt(identifier: string, success: boolean): void {
    const now = Date.now();
    const attempts = this.attemptCounts.get(identifier) || { count: 0, lastAttempt: now };

    if (success) {
      // Reset on successful login
      this.attemptCounts.delete(identifier);
    } else {
      // Increment failed attempts
      attempts.count++;
      attempts.lastAttempt = now;
      this.attemptCounts.set(identifier, attempts);
    }
  }

  // Get remaining lockout time
  static getRemainingLockoutTime(identifier: string): number {
    const attempts = this.attemptCounts.get(identifier);
    if (!attempts) return 0;

    const elapsed = Date.now() - attempts.lastAttempt;
    const remaining = this.LOCKOUT_DURATION - elapsed;
    return Math.max(0, remaining);
  }

  // Sanitize user input
  static sanitizeInput(input: string): string {
    return input.trim().replace(/[<>\"'&]/g, '');
  }

  // Validate email format with strict rules
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return emailRegex.test(email) && email.length <= 254;
  }

  // Check password strength
  static checkPasswordStrength(password: string): {
    score: number;
    feedback: string[];
    isStrong: boolean;
  } {
    const feedback: string[] = [];
    let score = 0;

    // Length check
    if (password.length >= 8) score += 1;
    else feedback.push('Use at least 8 characters');

    if (password.length >= 12) score += 1;

    // Character variety
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Include lowercase letters');

    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Include uppercase letters');

    if (/\d/.test(password)) score += 1;
    else feedback.push('Include numbers');

    if (/[^a-zA-Z0-9]/.test(password)) score += 1;
    else feedback.push('Include special characters');

    // Common patterns
    if (!/(.)\1{2,}/.test(password)) score += 1;
    else feedback.push('Avoid repeating characters');

    const isStrong = score >= 5;
    return { score, feedback, isStrong };
  }

  // Generate secure session token
  static generateSecureToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Check if running in secure context
  static isSecureContext(): boolean {
    return window.isSecureContext && (location.protocol === 'https:' || location.hostname === 'localhost');
  }

  // Validate redirect URLs to prevent open redirects
  static isValidRedirectUrl(url: string, allowedDomains: string[]): boolean {
    try {
      const urlObj = new URL(url);
      return allowedDomains.some(domain => 
        urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain)
      );
    } catch {
      return false;
    }
  }
}

// Content Security Policy helpers
export class CSPUtils {
  // Generate nonce for inline scripts
  static generateNonce(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...array));
  }

  // Validate CSP compliance
  static validateCSP(): boolean {
    // Check if CSP headers are present
    const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    return !!metaCSP;
  }
}

// Session management
export class SessionManager {
  private static readonly SESSION_KEY = 'auth_session';
  private static readonly SESSION_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours

  // Store session data securely
  static storeSession(data: any): void {
    const session = {
      data,
      timestamp: Date.now(),
      expires: Date.now() + this.SESSION_TIMEOUT
    };

    try {
      sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    } catch (error) {
      console.warn('Failed to store session data:', error);
    }
  }

  // Retrieve session data
  static getSession(): any | null {
    try {
      const stored = sessionStorage.getItem(this.SESSION_KEY);
      if (!stored) return null;

      const session = JSON.parse(stored);
      
      // Check if session has expired
      if (Date.now() > session.expires) {
        this.clearSession();
        return null;
      }

      return session.data;
    } catch (error) {
      console.warn('Failed to retrieve session data:', error);
      return null;
    }
  }

  // Clear session data
  static clearSession(): void {
    try {
      sessionStorage.removeItem(this.SESSION_KEY);
    } catch (error) {
      console.warn('Failed to clear session data:', error);
    }
  }

  // Check if session is valid
  static isSessionValid(): boolean {
    return this.getSession() !== null;
  }
}