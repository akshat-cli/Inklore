'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { BookOpen, Lock, Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, supabaseConfigured } = useAuth();

  const redirectTo = searchParams.get('redirectTo') || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await login(email, password);

    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    if (!supabaseConfigured) {
      // Demo mode — just redirect
      router.push(redirectTo);
      return;
    }

    setSuccessMsg('Signed in successfully. Redirecting…');
    setTimeout(() => router.push(redirectTo), 800);
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 text-charcoal hover:text-burgundy transition-colors">
            <BookOpen className="w-5 h-5 text-burgundy" />
            <span className="font-serif text-2xl">INKLORE</span>
          </Link>
          <h1 className="font-serif text-3xl text-charcoal mt-4">Welcome Back</h1>
          <p className="text-sm text-secondaryText">Sign in to your reader account</p>
        </div>

        {!supabaseConfigured && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-sm text-xs text-amber-800">
            <p className="font-semibold">Demo Mode Active</p>
            <p>Supabase is not configured. Enter any non-empty credentials to continue.</p>
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-sm text-xs text-rose-800 flex gap-2 items-start">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-800 flex gap-2 items-start">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-subtleBorder rounded-sm p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-secondaryText mb-1">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3 py-2.5 bg-paper/50 border border-subtleBorder rounded-sm text-sm text-charcoal focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-secondaryText mb-1">Password</label>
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
                className="w-full pl-10 pr-3 py-2.5 bg-paper/50 border border-subtleBorder rounded-sm text-sm text-charcoal focus:bg-white focus:border-burgundy focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => {
                setEmail('reader@inklore.com');
                setPassword('InkloreReader2026!');
                setError(null);
              }}
              className="text-burgundy hover:underline font-medium"
            >
              Fill Reader Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@inklore.com');
                setPassword('InkloreAdmin2026!');
                setError(null);
              }}
              className="text-stone-700 hover:text-burgundy font-medium underline"
            >
              Fill Admin Credentials
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Signing In…' : 'Sign In'}
          </button>

          <p className="text-center text-xs text-secondaryText">
            New to Inklore?{' '}
            <Link href="/auth/register" className="text-burgundy hover:underline font-medium">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
