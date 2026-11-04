'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Lock, Mail, User, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { register, supabaseConfigured } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    const result = await register(name, email, password);

    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    if (!supabaseConfigured) {
      router.push('/account');
      return;
    }

    setSuccessMsg(
      'Account created! Check your email for a confirmation link before signing in.'
    );
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 text-charcoal hover:text-burgundy transition-colors">
            <BookOpen className="w-5 h-5 text-burgundy" />
            <span className="font-serif text-2xl">INKLORE</span>
          </Link>
          <h1 className="font-serif text-3xl text-charcoal mt-4">Create Account</h1>
          <p className="text-sm text-secondaryText">Join the Inklore reading community</p>
        </div>

        {!supabaseConfigured && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-sm text-xs text-amber-800">
            <p className="font-semibold">Demo Mode Active</p>
            <p>Supabase is not configured. Registration simulates account creation.</p>
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-sm text-xs text-rose-800 flex gap-2 items-start">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-800 flex gap-2 items-start">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {!successMsg && (
          <form onSubmit={handleSubmit} className="bg-white border border-subtleBorder rounded-sm p-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-secondaryText mb-1">Full Name</label>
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
                  className="w-full pl-10 pr-3 py-2.5 bg-paper/50 border border-subtleBorder rounded-sm text-sm text-charcoal focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>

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
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full pl-10 pr-3 py-2.5 bg-paper/50 border border-subtleBorder rounded-sm text-sm text-charcoal focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondaryText mb-1">Confirm Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-secondaryText">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full pl-10 pr-3 py-2.5 bg-paper/50 border border-subtleBorder rounded-sm text-sm text-charcoal focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Creating Account…' : 'Create Account'}
            </button>

            <p className="text-center text-xs text-secondaryText">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-burgundy hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
