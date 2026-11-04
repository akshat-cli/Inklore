import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase/server';

const bookSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  author: z.string().min(1),
  authorBio: z.string().optional(),
  isbn: z.string().min(5),
  description: z.string().min(1),
  price: z.number().positive(),
  originalPrice: z.number().positive().optional(),
  coverImage: z.string().url(),
  genre: z.string().min(1),
  category: z.enum(['academic', 'classics', 'philosophy', 'poetry', 'fiction', 'non-fiction']),
  tags: z.array(z.string()).default([]),
  format: z.enum(['Paperback', 'Hardcover', 'E-Book']).default('Paperback'),
  pages: z.number().int().positive().default(200),
  language: z.string().default('English'),
  publisher: z.string().default('Inklore Press'),
  publishedYear: z.number().int().default(2024),
  stock: z.number().int().nonnegative().default(10),
});

/**
 * POST /api/admin/books
 *
 * Privileged endpoint for administrators to create or update book catalog items.
 * Strictly verifies admin role on the server before mutating the database.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = bookSchema.parse(body);

    const supabase = await createServerSupabaseClient();
    const adminClient = createAdminSupabaseClient();

    // In local demo mode, return simulated success
    if (!supabase || !adminClient) {
      return NextResponse.json({
        success: true,
        demo: true,
        book: { ...validated, id: validated.id || `book-${Date.now()}` },
      });
    }

    // Authenticate caller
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

    // Verify admin role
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

    const bookId = validated.id || `book-${Date.now()}`;
    const { data: book, error: dbError } = await adminClient
      .from('books')
      .upsert({
        id: bookId,
        title: validated.title,
        subtitle: validated.subtitle || null,
        author: validated.author,
        author_bio: validated.authorBio || null,
        isbn: validated.isbn,
        description: validated.description,
        price: validated.price,
        original_price: validated.originalPrice || null,
        cover_image: validated.coverImage,
        genre: validated.genre,
        category: validated.category,
        tags: validated.tags,
        format: validated.format,
        pages: validated.pages,
        language: validated.language,
        publisher: validated.publisher,
        published_year: validated.publishedYear,
        stock: validated.stock,
      })
      .select()
      .single();

    if (dbError) {
      return NextResponse.json(
        { error: `Database error: ${dbError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      book,
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid book payload', details: err.errors },
        { status: 422 }
      );
    }
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
