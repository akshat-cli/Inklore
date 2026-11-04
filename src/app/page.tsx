import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen, Compass, Award, Shield, Sparkles } from 'lucide-react';
import { INITIAL_BOOKS } from '@/lib/data/books';
import { BookCard } from '@/components/books/BookCard';
import { BookCover } from '@/components/books/BookCover';
import { formatPrice } from '@/lib/utils';

export default function HomePage() {
  const editorsPicks = INITIAL_BOOKS.filter((b) => b.editorsPick).slice(0, 4);
  const newArrivals = INITIAL_BOOKS.filter((b) => b.isNewArrival).slice(0, 4);
  const featuredAcademic = INITIAL_BOOKS.filter((b) => b.category === 'academic').slice(0, 4);
  const spotlightBook = INITIAL_BOOKS.find((b) => b.id === 'ddia-kleppmann-02') || INITIAL_BOOKS[0];

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="relative overflow-hidden bg-white border-b border-subtleBorder py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-parchment-light/80 border border-parchment text-charcoal text-xs font-semibold tracking-wider uppercase rounded-xs">
                <Sparkles className="w-3.5 h-3.5 text-burgundy" />
                <span>Curated Virtual Bookstore & Scholarly Vault</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-charcoal leading-[1.08] tracking-tight">
                Every story leaves a mark.
              </h1>

              <p className="text-base sm:text-lg text-secondaryText font-light leading-relaxed max-w-2xl">
                Inklore is an independent virtual sanctuary for voracious readers and ambitious students. From rigorous computer science and mathematical foundations to haunting Gothic classics and enduring philosophy.
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/books"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-burgundy hover:bg-burgundy-hover text-paper text-sm font-medium rounded-sm shadow-subtle transition-all duration-200"
                >
                  <span>Explore The Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/books?category=academic"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-white hover:bg-stone-50 text-charcoal border border-charcoal/80 text-sm font-medium rounded-sm transition-all duration-200"
                >
                  <BookOpen className="w-4 h-4 text-burgundy" />
                  <span>Academic Textbooks</span>
                </Link>
              </div>

              {/* Stats / Proof */}
              <div className="pt-8 border-t border-subtleBorder/70 grid grid-cols-3 gap-6 text-charcoal">
                <div>
                  <div className="font-serif text-2xl font-bold text-burgundy">100%</div>
                  <div className="text-xs text-secondaryText mt-0.5">Authentic Editions</div>
                </div>
                <div>
                  <div className="font-serif text-2xl font-bold text-burgundy">Zero</div>
                  <div className="text-xs text-secondaryText mt-0.5">Synthetic Fluff</div>
                </div>
                <div>
                  <div className="font-serif text-2xl font-bold text-burgundy">₹999+</div>
                  <div className="text-xs text-secondaryText mt-0.5">Complimentary Shipping</div>
                </div>
              </div>
            </div>

            {/* Right Featured Spotlight Column */}
            <div className="lg:col-span-5">
              <div className="relative bg-paper border border-subtleBorder rounded-sm p-6 sm:p-8 editorial-shadow">
                <div className="flex items-center justify-between pb-4 border-b border-subtleBorder mb-6">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-burgundy">
                    Curator Spotlight of the Month
                  </span>
                  <span className="text-xs text-secondaryText">Vol. 2026</span>
                </div>

                <div className="flex gap-6 items-start">
                  <div className="relative w-32 sm:w-36 aspect-[2/3] shrink-0 rounded-[2px] overflow-hidden book-spine-shadow bg-stone-100">
                    <BookCover
                      src={spotlightBook.coverImage}
                      alt={spotlightBook.title}
                      title={spotlightBook.title}
                      author={spotlightBook.author}
                      fill
                      sizes="150px"
                      priority
                    />
                  </div>

                  <div className="flex-1 space-y-2">
                    <span className="inline-block text-[10px] uppercase tracking-wider text-secondaryText font-medium">
                      {spotlightBook.genre}
                    </span>
                    <h2 className="font-serif text-lg sm:text-xl text-charcoal font-normal leading-snug line-clamp-2">
                      <Link href={`/books/${spotlightBook.id}`} className="hover:text-burgundy">
                        {spotlightBook.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-secondaryText font-light">
                      by {spotlightBook.author}
                    </p>
                    <div className="pt-2 text-base font-semibold text-charcoal">
                      {formatPrice(spotlightBook.price)}
                    </div>
                    <p className="text-xs text-secondaryText line-clamp-3 pt-1">
                      {spotlightBook.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-subtleBorder flex items-center justify-between">
                  <span className="text-xs text-stone-500 font-light italic">
                    &ldquo;An essential companion for every modern engineer.&rdquo;
                  </span>
                  <Link
                    href={`/books/${spotlightBook.id}`}
                    className="text-xs font-semibold text-burgundy hover:underline flex items-center gap-1"
                  >
                    <span>Read Overview</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VALUE & PHILOSOPHY PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="bg-white border border-subtleBorder p-6 rounded-sm space-y-3">
            <div className="w-10 h-10 rounded-full bg-parchment-light flex items-center justify-center text-burgundy">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg text-charcoal">Editorial Discrimination</h3>
            <p className="text-xs text-secondaryText leading-relaxed">
              We reject algorithmic shovelware. Every title in our catalog is vetted for scholarly rigor, literary distinction, and physical print quality.
            </p>
          </div>

          <div className="bg-white border border-subtleBorder p-6 rounded-sm space-y-3">
            <div className="w-10 h-10 rounded-full bg-parchment-light flex items-center justify-center text-burgundy">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg text-charcoal">Explainable Discovery</h3>
            <p className="text-xs text-secondaryText leading-relaxed">
              Our recommendation algorithms are transparent and grounded in author lineages, thematic genres, and real reader affinity—not sponsored ads.
            </p>
          </div>

          <div className="bg-white border border-subtleBorder p-6 rounded-sm space-y-3">
            <div className="w-10 h-10 rounded-full bg-parchment-light flex items-center justify-center text-burgundy">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg text-charcoal">Integrity of Commerce</h3>
            <p className="text-xs text-secondaryText leading-relaxed">
              Server-verified order calculations, transparent stock levels, and no deceptive dark patterns. A bookstore built on trust.
            </p>
          </div>
        </div>
      </section>

      {/* 3. EDITOR'S PICKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-subtleBorder">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
              Selected by our Bibliophiles
            </span>
            <h2 className="font-serif text-3xl text-charcoal mt-1">
              Editor&apos;s Picks
            </h2>
          </div>
          <Link
            href="/books?filter=editorsPick"
            className="mt-3 sm:mt-0 text-xs font-medium text-burgundy hover:underline inline-flex items-center gap-1"
          >
            <span>View all picks</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {editorsPicks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* 4. DISCIPLINE & GENRE TAXONOMY */}
      <section className="bg-white border-y border-subtleBorder py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
              Curated Shelves
            </span>
            <h2 className="font-serif text-3xl text-charcoal mt-1">
              Browse by Literary Discipline
            </h2>
            <p className="text-xs text-secondaryText mt-2">
              Explore specialized collections tailored for university coursework, intellectual inquiry, and deep reading.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link
              href="/books?category=academic"
              className="group p-6 bg-paper border border-subtleBorder rounded-sm hover:border-burgundy hover:shadow-card transition-all"
            >
              <div className="text-xs uppercase tracking-wider text-secondaryText font-medium mb-1">
                Field 01
              </div>
              <h3 className="font-serif text-xl text-charcoal group-hover:text-burgundy transition-colors">
                Academic & Computing
              </h3>
              <p className="text-xs text-secondaryText mt-2 line-clamp-2">
                Algorithms, distributed architectures, operating systems, and discrete mathematics.
              </p>
              <div className="mt-4 text-xs font-semibold text-burgundy inline-flex items-center gap-1">
                <span>Explore Shelves</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>

            <Link
              href="/books?category=classics"
              className="group p-6 bg-paper border border-subtleBorder rounded-sm hover:border-burgundy hover:shadow-card transition-all"
            >
              <div className="text-xs uppercase tracking-wider text-secondaryText font-medium mb-1">
                Field 02
              </div>
              <h3 className="font-serif text-xl text-charcoal group-hover:text-burgundy transition-colors">
                Literary Classics
              </h3>
              <p className="text-xs text-secondaryText mt-2 line-clamp-2">
                Victorian gothic, Russian psychological realism, and 20th-century political dystopias.
              </p>
              <div className="mt-4 text-xs font-semibold text-burgundy inline-flex items-center gap-1">
                <span>Explore Shelves</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>

            <Link
              href="/books?category=philosophy"
              className="group p-6 bg-paper border border-subtleBorder rounded-sm hover:border-burgundy hover:shadow-card transition-all"
            >
              <div className="text-xs uppercase tracking-wider text-secondaryText font-medium mb-1">
                Field 03
              </div>
              <h3 className="font-serif text-xl text-charcoal group-hover:text-burgundy transition-colors">
                Philosophy & Thought
              </h3>
              <p className="text-xs text-secondaryText mt-2 line-clamp-2">
                Stoic journals, existential manifestos, epistemology, and the human search for meaning.
              </p>
              <div className="mt-4 text-xs font-semibold text-burgundy inline-flex items-center gap-1">
                <span>Explore Shelves</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>

            <Link
              href="/books?category=poetry"
              className="group p-6 bg-paper border border-subtleBorder rounded-sm hover:border-burgundy hover:shadow-card transition-all"
            >
              <div className="text-xs uppercase tracking-wider text-secondaryText font-medium mb-1">
                Field 04
              </div>
              <h3 className="font-serif text-xl text-charcoal group-hover:text-burgundy transition-colors">
                Poetry & Letters
              </h3>
              <p className="text-xs text-secondaryText mt-2 line-clamp-2">
                Collected verses, meditative correspondences, and craft reflections from master poets.
              </p>
              <div className="mt-4 text-xs font-semibold text-burgundy inline-flex items-center gap-1">
                <span>Explore Shelves</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. ACADEMIC & RESEARCH TEXTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-subtleBorder">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
              Curated for University Students & Engineers
            </span>
            <h2 className="font-serif text-3xl text-charcoal mt-1">
              Foundational Computing & Sciences
            </h2>
          </div>
          <Link
            href="/books?category=academic"
            className="mt-3 sm:mt-0 text-xs font-medium text-burgundy hover:underline inline-flex items-center gap-1"
          >
            <span>View all course texts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {featuredAcademic.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* 6. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-subtleBorder">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
              Fresh Acquisitions
            </span>
            <h2 className="font-serif text-3xl text-charcoal mt-1">
              New Arrivals to the Vault
            </h2>
          </div>
          <Link
            href="/books?filter=new"
            className="mt-3 sm:mt-0 text-xs font-medium text-burgundy hover:underline inline-flex items-center gap-1"
          >
            <span>Browse recent arrivals</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {newArrivals.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* 7. EDITORIAL MANIFESTO / BANNER */}
      <section className="bg-charcoal text-paper py-16 px-4 sm:px-6 lg:px-8 border-y border-stone-800">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <span className="text-xs uppercase tracking-widest text-parchment font-semibold">
            The Inklore Manifesto
          </span>
          <blockquote className="font-serif text-2xl sm:text-3xl text-paper leading-snug italic font-normal">
            &ldquo;A book is not a retail SKU. It is a vessel of human struggle, illumination, and memory. Our task as booksellers is to honor that craft in every screen we render.&rdquo;
          </blockquote>
          <div className="pt-2 text-xs text-stone-400 font-light">
            — Eleanor Vance, Founding Curator
          </div>
        </div>
      </section>
    </div>
  );
}
