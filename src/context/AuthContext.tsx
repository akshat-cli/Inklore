'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Address } from '@/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  avatarUrl?: string;
  addresses?: Address[];
}

interface AuthContextType {
  user: AuthUser | null;
  isAdmin: boolean;
  isLoading: boolean;
  supabaseConfigured: boolean;
  // Real auth methods (backed by Supabase when configured)
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  register: (name: string, email: string, password: string) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
  // Global Auth Modal controls
  authModalOpen: boolean;
  authModalTab: 'signin' | 'register' | 'admin';
  openAuthModal: (tab?: 'signin' | 'register' | 'admin') => void;
  closeAuthModal: () => void;
  // Demo persona switcher — clearly separated, does NOT affect API auth
  demoPersona: 'customer' | 'admin';
  switchDemoPersona: (role: 'customer' | 'admin') => void;
}

// ---------------------------------------------------------------------------
// Demo fallback data (used when Supabase is not configured)
// ---------------------------------------------------------------------------

const DEMO_USER: AuthUser = {
  id: 'demo-usr-student-01',
  email: 'reader@inklore.com',
  name: 'Aarav Sharma',
  role: 'customer',
  addresses: [
    {
      fullName: 'Aarav Sharma',
      email: 'reader@inklore.com',
      phone: '+91 98765 43210',
      street: '42 University Crescent, Hostel 4',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560012',
      country: 'India',
    },
  ],
};

const DEMO_ADMIN: AuthUser = {
  id: 'demo-usr-admin-01',
  email: 'admin@inklore.com',
  name: 'Eleanor Vance (Curator)',
  role: 'admin',
  addresses: [],
};

const DEMO_PERSONA_KEY = 'inklore_demo_persona_v1';

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [demoPersona, setDemoPersona] = useState<'customer' | 'admin'>('customer');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'signin' | 'register' | 'admin'>('signin');

  const openAuthModal = useCallback((tab: 'signin' | 'register' | 'admin' = 'signin') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const supabase = isSupabaseConfigured ? createSupabaseBrowserClient() : null;

  // ------------------------------------------------------------------
  // Supabase helpers
  // ------------------------------------------------------------------

  /** Fetch the user's profile (role, name) from the `profiles` table */
  const fetchProfile = useCallback(
    async (supabaseUser: User): Promise<AuthUser> => {
      const client = supabase;
      if (!client) {
        return {
          id: supabaseUser.id,
          email: supabaseUser.email ?? '',
          name: supabaseUser.user_metadata?.name ?? supabaseUser.email ?? '',
          role: 'customer',
        };
      }
      try {
        const { data, error } = await client
          .from('profiles')
          .select('id, name, role')
          .eq('id', supabaseUser.id)
          .single();

        if (error || !data) {
          // If profile row doesn't exist yet, insert customer profile
          const resolvedName =
            supabaseUser.user_metadata?.name ||
            supabaseUser.email?.split('@')[0] ||
            'Reader';

          const { data: newProfile } = await client
            .from('profiles')
            .insert({
              id: supabaseUser.id,
              email: supabaseUser.email ?? '',
              name: resolvedName,
              role: 'customer',
            })
            .select()
            .single();

          return {
            id: supabaseUser.id,
            email: supabaseUser.email ?? '',
            name: newProfile?.name ?? resolvedName,
            role: newProfile?.role === 'admin' ? 'admin' : 'customer',
          };
        }

        return {
          id: supabaseUser.id,
          email: supabaseUser.email ?? '',
          name: data.name ?? supabaseUser.user_metadata?.name ?? supabaseUser.email ?? '',
          role: data.role === 'admin' ? 'admin' : 'customer',
        };
      } catch {
        return {
          id: supabaseUser.id,
          email: supabaseUser.email ?? '',
          name: supabaseUser.user_metadata?.name ?? supabaseUser.email ?? '',
          role: 'customer',
        };
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // ------------------------------------------------------------------
  // Initialisation
  // ------------------------------------------------------------------

  useEffect(() => {
    // Load demo persona preference
    try {
      const stored = localStorage.getItem(DEMO_PERSONA_KEY);
      if (stored === 'admin' || stored === 'customer') setDemoPersona(stored);
    } catch { /* ignore */ }

    if (!supabase) {
      // Supabase not configured — use demo mode
      setUser(null);
      setIsLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await fetchProfile(session.user);
        setUser(profile);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event: string, session: Session | null) => {
        if (session?.user) {
          const profile = await fetchProfile(session.user);
          setUser(profile);
        } else {
          setUser(null);
        }
        setIsLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ------------------------------------------------------------------
  // Auth actions
  // ------------------------------------------------------------------

  const login = useCallback(
    async (email: string, password: string): Promise<{ error: string | null }> => {
      if (!supabase) {
        // Demo mode: accept any non-empty credentials
        if (!email || !password) return { error: 'Please enter your email and password.' };
        return { error: null };
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      return { error: null };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<{ error: string | null }> => {
      if (!supabase) {
        if (!name || !email || !password) return { error: 'All fields are required.' };
        return { error: null };
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) return { error: error.message };

      if (data?.user && data?.session) {
        try {
          await supabase.from('profiles').insert({
            id: data.user.id,
            email: data.user.email ?? email,
            name,
            role: 'customer',
          });
        } catch {
          // Handled gracefully if row already exists
        }
      }
      return { error: null };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [supabase]
  );

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ------------------------------------------------------------------
  // Demo persona switcher (cosmetic only — does NOT affect API auth)
  // ------------------------------------------------------------------

  const switchDemoPersona = useCallback((role: 'customer' | 'admin') => {
    setDemoPersona(role);
    try { localStorage.setItem(DEMO_PERSONA_KEY, role); } catch { /* ignore */ }
  }, []);

  // ------------------------------------------------------------------
  // Derive the effective user for UI rendering
  // In demo mode (no Supabase), use the demo persona.
  // With real Supabase, use the actual authenticated user (or null).
  // ------------------------------------------------------------------

  const effectiveUser: AuthUser | null = (() => {
    if (isSupabaseConfigured) return user;
    // Demo mode: always show a demo persona so the UI is explorable
    return demoPersona === 'admin' ? DEMO_ADMIN : DEMO_USER;
  })();

  const isAdmin = effectiveUser?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user: effectiveUser,
        isAdmin,
        isLoading,
        supabaseConfigured: isSupabaseConfigured,
        login,
        register,
        logout,
        authModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        demoPersona,
        switchDemoPersona,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
