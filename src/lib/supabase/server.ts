import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  '';

// Server-only secret: supports new sb_secret_... format and legacy service role key
const supabaseServiceKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  '';

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isServerSupabaseConfigured = Boolean(
  supabaseUrl && (supabaseServiceKey || supabaseAnonKey)
);

/**
 * Creates a server client that reads/writes session cookies.
 * Use this in Server Components and Route Handlers that need
 * session-aware queries (RLS enforced via the user's JWT).
 */
export async function createServerSupabaseClient() {
  if (!isServerSupabaseConfigured) return null;
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey || supabaseServiceKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // setAll may be called from a Server Component where mutations are
          // not allowed; the middleware handles refresh in that case.
        }
      },
    },
  });
}

/**
 * Creates a privileged admin client using the service role key.
 * This bypasses RLS — only use in server-side Route Handlers after
 * you have already verified the user is an administrator.
 * NEVER expose this client or its key to the browser.
 */
export function createAdminSupabaseClient() {
  if (!supabaseUrl || !supabaseServiceKey) return null;
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** @deprecated Use createServerSupabaseClient() instead */
export function createServerSupabaseClientLegacy() {
  return createAdminSupabaseClient();
}
