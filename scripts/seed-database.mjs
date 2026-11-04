import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL;

const serviceKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Missing Supabase credentials in environment.');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Load INITIAL_BOOKS from compiled or ts source
const fileContent = readFileSync('./src/lib/data/books.ts', 'utf-8');
// Extract the array using a regex / simple eval
const jsonStart = fileContent.indexOf('export const INITIAL_BOOKS: Book[] = [');
const arrayStr = fileContent
  .slice(jsonStart + 'export const INITIAL_BOOKS: Book[] = '.length)
  .replace(/;\s*$/, '');

let books = [];
try {
  // eslint-disable-next-line no-eval
  books = eval(arrayStr);
} catch (e) {
  console.error('Failed to parse books:', e);
  process.exit(1);
}

async function seed() {
  console.log(`\n--- Seeding Books to Supabase ---`);
  console.log(`Found ${books.length} curated books in catalog data.`);

  for (const b of books) {
    const row = {
      id: b.id,
      title: b.title,
      subtitle: b.subtitle || null,
      author: b.author,
      author_bio: b.authorBio || null,
      isbn: b.isbn,
      description: b.description,
      price: b.price,
      original_price: b.originalPrice || null,
      cover_image: b.coverImage,
      genre: b.genre,
      category: b.category,
      tags: b.tags || [],
      format: b.format || 'Paperback',
      pages: b.pages || 200,
      language: b.language || 'English',
      publisher: b.publisher || 'Editorial Press',
      published_year: b.publishedYear || 2024,
      stock: b.stock || 10,
      rating: b.rating || 5.0,
      review_count: b.reviewCount || 0,
      featured: b.featured || false,
      editors_pick: b.editorsPick || false,
      is_new_arrival: b.isNewArrival || false,
    };

    const { error } = await supabase.from('books').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error(`Failed to upsert "${b.title}":`, error.message);
    } else {
      console.log(` ✓ Upserted: ${b.title}`);
    }
  }

  const { count } = await supabase.from('books').select('*', { count: 'exact', head: true });
  console.log(`\n[SUCCESS] Supabase catalog now contains ${count} books!`);
}

seed();
