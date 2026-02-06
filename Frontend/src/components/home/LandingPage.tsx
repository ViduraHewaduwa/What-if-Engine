import React, { useState } from 'react';
import { AuthModal } from '../auth/AuthModal';

export const LandingPage: React.FC = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <>
      <div className="min-h-screen relative overflow-hidden">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/10 via-purple-900/10 to-pink-900/10 animate-pulse"></div>
        
        {/* Hero Section */}
        <section className="relative section-spacing padding-generous-x">
          <div className="container-center">
            <div className="center-content margin-section">
              <h1 className="text-5xl md:text-7xl font-bold mb-6 typewriter-reveal leading-tight center-text">
                Explore Your
                <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
                  Alternative
                </span>
                <span className="block">Timelines</span>
              </h1>
            </div>
            
            <p className="text-xl md:text-2xl text-secondary mb-12 max-w-3xl center-text leading-relaxed">
              What if you had made different choices? Discover how single decisions could have 
              changed your entire life path with AI-powered counterfactual reasoning.
            </p>

            <div className="flex-col-center gap-section mb-16 sm:flex-row">
              <button
                onClick={() => setShowAuthModal(true)}
                className="btn-primary interactive-element text-lg px-10 py-5 text-white font-semibold shadow-2xl"
              >
                <span className="relative z-10">Start Your Journey</span>
              </button>
              <button className="btn-secondary interactive-element text-lg px-10 py-5 font-semibold">
                See How It Works
              </button>
            </div>

            {/* Enhanced Feature Preview */}
            <div className="glass-surface padding-section max-w-4xl shadow-2xl">
              <div className="card-grid">
                <div className="card-content group">
                  <div className="w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">AI-Powered Analysis</h3>
                  <p className="text-sm text-secondary leading-relaxed">
                    Advanced reasoning engine explores realistic alternative outcomes with scientific precision
                  </p>
                </div>

                <div className="card-content group">
                  <div className="w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Multi-Dimensional Impact</h3>
                  <p className="text-sm text-secondary leading-relaxed">
                    See how decisions ripple across career, health, relationships, finances, and personal growth
                  </p>
                </div>

                <div className="card-content group">
                  <div className="w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-pink-500 to-pink-600 flex-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Actionable Insights</h3>
                  <p className="text-sm text-secondary leading-relaxed">
                    Transform understanding into practical guidance for better future decisions
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced How It Works Section */}
        <section className="section-spacing padding-generous-x relative">
          <div className="container-center">
            <div className="center-content margin-section">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">How It Works</h2>
              <p className="text-xl text-secondary max-w-3xl">
                Our AI analyzes your past decisions and generates realistic alternative timelines
              </p>
            </div>

            <div className="card-grid">
              <div className="glass-surface card-content group hover:scale-105 transition-all duration-300">
                <div className="w-20 h-20 mb-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex-center text-white font-bold text-2xl shadow-xl">
                  1
                </div>
                <h3 className="text-2xl font-semibold mb-6">Describe Your Decision</h3>
                <p className="text-secondary leading-relaxed">
                  Tell us about a past choice you made and provide context about your situation at the time. 
                  Our AI understands nuance and complexity.
                </p>
              </div>

              <div className="glass-surface card-content group hover:scale-105 transition-all duration-300">
                <div className="w-20 h-20 mb-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex-center text-white font-bold text-2xl shadow-xl">
                  2
                </div>
                <h3 className="text-2xl font-semibold mb-6">AI Analysis</h3>
                <p className="text-secondary leading-relaxed">
                  Our engine generates 3-5 alternative timelines, changing only one variable while keeping 
                  everything else constant for scientific accuracy.
                </p>
              </div>

              <div className="glass-surface card-content group hover:scale-105 transition-all duration-300">
                <div className="w-20 h-20 mb-8 rounded-full bg-gradient-to-br from-pink-500 to-red-500 flex-center text-white font-bold text-2xl shadow-xl">
                  3
                </div>
                <h3 className="text-2xl font-semibold mb-6">Explore & Learn</h3>
                <p className="text-secondary leading-relaxed">
                  Discover insights about your decision patterns and get actionable advice for future choices. 
                  Growth through understanding.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced CTA Section */}
        <section className="section-spacing padding-generous-x">
          <div className="container-center">
            <div className="glass-surface padding-section relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10"></div>
              <div className="relative z-10 center-content">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Explore?</h2>
                <p className="text-xl md:text-2xl text-secondary mb-10 leading-relaxed">
                  Start with 3 free scenarios. No credit card required.
                </p>
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="btn-primary interactive-element text-xl px-12 py-6 font-semibold shadow-2xl"
                >
                  <span className="relative z-10">Get Started Free</span>
                </button>
                <p className="text-sm text-secondary mt-6">
                  Join thousands discovering their alternative paths
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialView="register"
      />
    </>
  );
};