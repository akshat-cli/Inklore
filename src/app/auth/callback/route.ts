import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

/**
 * /auth/callback — handles the OAuth / magic-link / email-confirmation redirect
 * from Supabase. Exchanges the one-time `code` for a session cookie, then
 * redirects the user to the originally intended page.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/account';

  if (code) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // If code is missing or exchange failed, send to login with an error hint
  return NextResponse.redirect(`${origin}/auth/login?error=confirmation_failed`);
}
