import { NextResponse } from 'next/server';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase/server';

/**
 * DELETE /api/admin/books/[id]
 *
 * Privileged endpoint for administrators to delete a book from the catalog.
 */
export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const bookId = params.id;
    const supabase = await createServerSupabaseClient();
    const adminClient = createAdminSupabaseClient();

    if (!supabase || !adminClient) {
      return NextResponse.json({
        success: true,
        demo: true,
        message: `Book ${bookId} removed (demo mode)`,
      });
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: Authentication required.' },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || profile?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Administrator privileges required.' },
        { status: 403 }
      );
    }

    const { error: deleteError } = await adminClient
      .from('books')
      .delete()
      .eq('id', bookId);

    if (deleteError) {
      return NextResponse.json(
        { error: `Database error: ${deleteError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Book ${bookId} successfully deleted.`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
