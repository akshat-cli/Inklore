'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  BookOpen,
  Lock,
  Mail,
  User,
  ShieldCheck,
  AlertCircle,
  CheckCircle,
  KeyRound,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export type AuthModalTab = 'signin' | 'register' | 'admin';

export function AuthModal() {
  const router = useRouter();
  const {
    login,
    register,
    supabaseConfigured,
    authModalOpen,
    authModalTab,
    closeAuthModal,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AuthModalTab>('signin');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (authModalOpen) {
      setActiveTab(authModalTab);
      setErrorMessage(null);
      setSuccessMessage(null);
      if (authModalTab === 'admin') {
        setEmail('admin@inklore.com');
        setPassword('InkloreAdmin2026!');
      }
    }
  }, [authModalOpen, authModalTab]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && authModalOpen) closeAuthModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const fillAdminCredentials = () => {
    setEmail('admin@inklore.com');
    setPassword('InkloreAdmin2026!');
    setErrorMessage(null);
  };

  const fillReaderCredentials = () => {
    setEmail('reader@inklore.com');
    setPassword('InkloreReader2026!');
    setErrorMessage(null);
  };

  const handleSignIn = async (e: React.FormEvent, isAdminTarget = false) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await login(email, password);

    if (result.error) {
      setErrorMessage(result.error);
      setIsSubmitting(false);
      return;
    }

    setSuccessMessage(isAdminTarget ? 'Curator session verified. Opening portal…' : 'Signed in successfully.');
    setTimeout(() => {
      setIsSubmitting(false);
      closeAuthModal();
      if (isAdminTarget) {
        router.push('/admin');
      } else {
        router.refresh();
      }
    }, 600);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    const result = await register(name, email, password);

    if (result.error) {
      setErrorMessage(result.error);
      setIsSubmitting(false);
      return;
    }

    if (!supabaseConfigured) {
      setSuccessMessage('Account created! Welcome to Inklore.');
      setTimeout(() => {
        setIsSubmitting(false);
        closeAuthModal();
        router.push('/account');
      }, 700);
      return;
    }

    setSuccessMessage('Account registered! If confirmation was required, check your email, or sign in now.');
    setIsSubmitting(false);
    setTimeout(() => {
      setActiveTab('signin');
      setSuccessMessage(null);
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-charcoal/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
      aria-modal="true"
      role="dialog"
    >
      <div className="min-h-full flex items-center justify-center p-4 sm:p-6">
        <div
          className="relative bg-paper border border-subtleBorder max-w-md w-full rounded-sm shadow-2xl overflow-hidden my-6 text-left"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Decorative Border */}
          <div className="h-1 bg-burgundy w-full" />

          {/* Modal Header */}
          <div className="p-5 pb-4 flex items-start justify-between border-b border-subtleBorder/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xs bg-white border border-subtleBorder flex items-center justify-center text-burgundy shadow-xs">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-secondaryText font-medium block">
                  INKLORE LITERARY PORTAL
                </span>
                <h2 className="font-serif text-xl sm:text-2xl text-charcoal">
                  {activeTab === 'signin' && 'Sign In to Satchel'}
                  {activeTab === 'register' && 'Become a Reader'}
                  {activeTab === 'admin' && 'Curator Administration'}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={closeAuthModal}
              className="p-1.5 text-secondaryText hover:text-charcoal transition-colors rounded-xs hover:bg-stone-200/60"
              aria-label="Close authentication modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Selection */}
          <div className="flex border-b border-subtleBorder bg-stone-100/70 text-xs">
            <button
              type="button"
              onClick={() => {
                setActiveTab('signin');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2.5 px-3 text-center font-medium transition-colors border-b-2 ${
                activeTab === 'signin'
                  ? 'border-burgundy text-burgundy bg-white font-semibold'
                  : 'border-transparent text-secondaryText hover:text-charcoal'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2.5 px-3 text-center font-medium transition-colors border-b-2 ${
                activeTab === 'register'
                  ? 'border-burgundy text-burgundy bg-white font-semibold'
                  : 'border-transparent text-secondaryText hover:text-charcoal'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                setErrorMessage(null);
                fillAdminCredentials();
              }}
              className={`flex-1 py-2.5 px-3 text-center font-medium transition-colors border-b-2 flex items-center justify-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'border-burgundy text-burgundy bg-white font-semibold'
                  : 'border-transparent text-secondaryText hover:text-charcoal'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-burgundy" />
              <span>Admin</span>
            </button>
          </div>

          {/* Messages */}
          {(errorMessage || successMessage) && (
            <div className="px-6 pt-4 space-y-2">
              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{successMessage}</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 1: READER SIGN IN */}
          {activeTab === 'signin' && (
            <form onSubmit={(e) => handleSignIn(e, false)} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="reader@inklore.com"
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-subtleBorder rounded-sm text-sm text-charcoal placeholder:text-stone-400 focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-subtleBorder rounded-sm text-sm text-charcoal placeholder:text-stone-400 focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={fillReaderCredentials}
                  className="text-burgundy hover:text-burgundy-hover hover:underline inline-flex items-center gap-1.5 font-medium"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Quick Fill Reader Demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('admin');
                    fillAdminCredentials();
                  }}
                  className="text-secondaryText hover:text-charcoal"
                >
                  Sign in as Admin &rarr;
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
                >
                  {isSubmitting ? (
                    <span>Verifying Session…</span>
                  ) : (
                    <>
                      <span>Enter Bookstore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              <p className="text-center text-xs text-secondaryText pt-1">
                Do not have an account?{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('register')}
                  className="text-burgundy font-medium hover:underline"
                >
                  Create one now
                </button>
              </p>
            </form>
          )}

          {/* TAB 2: CREATE ACCOUNT */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegister} className="p-6 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-subtleBorder rounded-sm text-sm text-charcoal placeholder:text-stone-400 focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-subtleBorder rounded-sm text-sm text-charcoal placeholder:text-stone-400 focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1.5">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 chars"
                      className="w-full pl-10 pr-3 py-2.5 bg-white border border-subtleBorder rounded-sm text-sm text-charcoal placeholder:text-stone-400 focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1.5">Confirm</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat"
                      className="w-full pl-10 pr-3 py-2.5 bg-white border border-subtleBorder rounded-sm text-sm text-charcoal placeholder:text-stone-400 focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
                >
                  {isSubmitting ? <span>Creating Reader Profile…</span> : <span>Register Reader Account</span>}
                </button>
              </div>

              <p className="text-center text-xs text-secondaryText">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('signin')}
                  className="text-burgundy font-medium hover:underline"
                >
                  Sign in
                </button>
              </p>
            </form>
          )}

          {/* TAB 3: ADMIN SIGN IN */}
          {activeTab === 'admin' && (
            <form onSubmit={(e) => handleSignIn(e, true)} className="p-6 space-y-4">
              <div className="p-3 bg-amber-50/90 border border-amber-200/80 rounded-xs text-xs text-amber-900 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-amber-950">
                  <ShieldCheck className="w-4 h-4 text-amber-700" />
                  <span>Curator Administrator Access</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-800">
                  Authorized administrators have verified access to catalog editing, inventory control, and parcel fulfilment.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Admin Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@inklore.com"
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-subtleBorder rounded-sm text-sm text-charcoal placeholder:text-stone-400 focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Admin Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3 py-2.5 bg-white border border-subtleBorder rounded-sm text-sm text-charcoal placeholder:text-stone-400 focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Quick Fill Admin Button */}
              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={fillAdminCredentials}
                  className="text-burgundy hover:text-burgundy-hover hover:underline inline-flex items-center gap-1.5 font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Fill Pre-configured Admin Credentials</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signin');
                    setEmail('');
                    setPassword('');
                  }}
                  className="text-secondaryText hover:text-charcoal"
                >
                  &larr; Reader Sign In
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 bg-charcoal hover:bg-burgundy text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                >
                  {isSubmitting ? (
                    <span>Verifying Administrator Token…</span>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-parchment" />
                      <span>Authorize &amp; Open Admin Dashboard</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-[11px] text-stone-500 text-center border-t border-subtleBorder pt-3">
                <span>Configured Admin Email: </span>
                <code className="font-mono text-charcoal font-semibold">admin@inklore.com</code>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
