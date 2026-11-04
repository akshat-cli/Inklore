'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Filter,
  X,
  RotateCcw,
  SlidersHorizontal,
  Search,
  ChevronDown
} from 'lucide-react';
import { INITIAL_BOOKS } from '@/lib/data/books';
import { BookCard } from '@/components/books/BookCard';
import { BookCategory } from '@/types';

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL state
  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'all';
  const sortParam = searchParams.get('sort') || 'featured';
  const filterParam = searchParams.get('filter') || 'all';

  // Local filter states
  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [selectedFormat, setSelectedFormat] = useState<string>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>(sortParam);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync state if queryParam changed from nav
  React.useEffect(() => {
    setSearchQuery(queryParam);
  }, [queryParam]);

  React.useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  const categories: { label: string; value: string }[] = [
    { label: 'All Disciplines', value: 'all' },
    { label: 'Academic & Computing', value: 'academic' },
    { label: 'Literary Classics', value: 'classics' },
    { label: 'Philosophy & Thought', value: 'philosophy' },
    { label: 'Poetry & Letters', value: 'poetry' },
    { label: 'Modern Fiction', value: 'fiction' },
  ];

  const priceRanges = [
    { label: 'All Prices', value: 'all' },
    { label: 'Under ₹500', value: 'under-500' },
    { label: '₹500 – ₹1,000', value: '500-1000' },
    { label: 'Above ₹1,000', value: 'above-1000' },
  ];

  const sortOptions = [
    { label: 'Curated & Featured', value: 'featured' },
    { label: 'Price: Low to High', value: 'price-asc' },
    { label: 'Price: High to Low', value: 'price-desc' },
    { label: 'Reader Rating: High to Low', value: 'rating' },
    { label: 'Publication Year: Newest', value: 'year' },
    { label: 'Alphabetical: Title A-Z', value: 'title' },
  ];

  // Filtering & Sorting Pipeline
  const filteredBooks = useMemo(() => {
    return INITIAL_BOOKS.filter((book) => {
      // 1. Text Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = book.title.toLowerCase().includes(q);
        const matchAuthor = book.author.toLowerCase().includes(q);
        const matchIsbn = book.isbn.toLowerCase().includes(q);
        const matchGenre = book.genre.toLowerCase().includes(q);
        const matchTags = book.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchTitle && !matchAuthor && !matchIsbn && !matchGenre && !matchTags) {
          return false;
        }
      }

      // 2. Category filter
      if (selectedCategory !== 'all' && book.category !== selectedCategory) {
        return false;
      }

      // 3. Format filter
      if (selectedFormat !== 'all' && book.format.toLowerCase() !== selectedFormat.toLowerCase()) {
        return false;
      }

      // 4. In Stock filter
      if (inStockOnly && book.stock <= 0) {
        return false;
      }

      // 5. Special flag filters
      if (filterParam === 'editorsPick' && !book.editorsPick) {
        return false;
      }
      if (filterParam === 'new' && !book.isNewArrival) {
        return false;
      }

      // 6. Price range
      if (selectedPriceRange === 'under-500' && book.price >= 500) return false;
      if (selectedPriceRange === '500-1000' && (book.price < 500 || book.price > 1000)) return false;
      if (selectedPriceRange === 'above-1000' && book.price <= 1000) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'year') return b.publishedYear - a.publishedYear;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      // default: featured / editors pick
      return (b.editorsPick ? 1 : 0) - (a.editorsPick ? 1 : 0);
    });
  }, [
    searchQuery,
    selectedCategory,
    selectedFormat,
    selectedPriceRange,
    inStockOnly,
    sortBy,
    filterParam,
  ]);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedFormat('all');
    setSelectedPriceRange('all');
    setInStockOnly(false);
    setSortBy('featured');
    router.push('/books');
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'all' ||
    selectedFormat !== 'all' ||
    selectedPriceRange !== 'all' ||
    inStockOnly ||
    filterParam !== 'all';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="pb-8 border-b border-subtleBorder mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
          The Inklore Vault
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-charcoal mt-1">
          Complete Bookstore Catalog
        </h1>
        <p className="text-sm text-secondaryText font-light max-w-2xl mt-2">
          Browse our curated catalog across computer science, higher mathematics, timeless literature, and philosophy.
        </p>
      </div>

      {/* Main Grid: Sidebar Filters + Products */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* DESKTOP SIDEBAR FILTERS */}
        <aside className="hidden lg:block space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-subtleBorder">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-charcoal">
              <Filter className="w-4 h-4 text-burgundy" />
              <span>Filters</span>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs text-burgundy hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Search Box */}
          <div className="space-y-2">
            <label htmlFor="catalog-search" className="text-xs font-semibold uppercase tracking-wider text-secondaryText">
              Keyword Search
            </label>
            <div className="relative">
              <input
                id="catalog-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Title, author, ISBN..."
                className="w-full bg-white border border-subtleBorder rounded-sm py-2 pl-9 pr-3 text-xs text-charcoal focus:border-burgundy focus:outline-none"
              />
              <Search className="w-3.5 h-3.5 text-secondaryText absolute left-3 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-charcoal"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Disciplines / Categories */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-secondaryText block">
              Discipline
            </label>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`w-full text-left px-2.5 py-1.5 text-xs rounded-xs flex items-center justify-between transition-colors ${
                    selectedCategory === cat.value
                      ? 'bg-burgundy text-paper font-medium'
                      : 'text-charcoal hover:bg-stone-200/60'
                  }`}
                >
                  <span>{cat.label}</span>
                  {selectedCategory === cat.value && <span className="text-[10px]">●</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Format */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-secondaryText block">
              Format
            </label>
            <div className="flex gap-2">
              {['all', 'Paperback', 'Hardcover'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setSelectedFormat(fmt)}
                  className={`flex-1 py-1.5 text-xs rounded-xs border text-center transition-colors ${
                    selectedFormat.toLowerCase() === fmt.toLowerCase()
                      ? 'bg-charcoal text-paper border-charcoal font-medium'
                      : 'bg-white border-subtleBorder text-charcoal hover:border-charcoal'
                  }`}
                >
                  {fmt === 'all' ? 'All' : fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-secondaryText block">
              Price Range
            </label>
            <div className="space-y-1">
              {priceRanges.map((range) => (
                <label
                  key={range.value}
                  className="flex items-center gap-2 text-xs text-charcoal cursor-pointer hover:text-burgundy"
                >
                  <input
                    type="radio"
                    name="priceRange"
                    value={range.value}
                    checked={selectedPriceRange === range.value}
                    onChange={(e) => setSelectedPriceRange(e.target.value)}
                    className="accent-burgundy text-burgundy"
                  />
                  <span>{range.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="pt-2">
            <label className="flex items-center gap-2 text-xs text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-burgundy text-burgundy rounded-xs"
              />
              <span>In stock only</span>
            </label>
          </div>
        </aside>

        {/* MAIN PRODUCT AREA */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Bar: Count, Active Badges, and Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-subtleBorder">
            <div className="flex items-center gap-3">
              {/* Mobile Filter Button */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-subtleBorder text-xs font-medium rounded-sm text-charcoal"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter Books</span>
              </button>

              <span className="text-xs text-secondaryText font-light">
                Showing <strong className="font-semibold text-charcoal">{filteredBooks.length}</strong> of{' '}
                {INITIAL_BOOKS.length} titles
              </span>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs text-secondaryText">
                Sort by:
              </label>
              <div className="relative">
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-subtleBorder rounded-sm py-1.5 pl-3 pr-8 text-xs text-charcoal focus:border-burgundy focus:outline-none appearance-none cursor-pointer"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-secondaryText absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Active Filter Badges */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-subtleBorder text-xs text-charcoal rounded-sm">
                  <span>Search: &quot;{searchQuery}&quot;</span>
                  <button type="button" onClick={() => setSearchQuery('')} aria-label="Remove search filter">
                    <X className="w-3 h-3 text-secondaryText hover:text-charcoal" />
                  </button>
                </span>
              )}
              {selectedCategory !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-subtleBorder text-xs text-charcoal rounded-sm">
                  <span>Category: {selectedCategory}</span>
                  <button type="button" onClick={() => setSelectedCategory('all')} aria-label="Remove category filter">
                    <X className="w-3 h-3 text-secondaryText hover:text-charcoal" />
                  </button>
                </span>
              )}
              {selectedFormat !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-subtleBorder text-xs text-charcoal rounded-sm">
                  <span>Format: {selectedFormat}</span>
                  <button type="button" onClick={() => setSelectedFormat('all')} aria-label="Remove format filter">
                    <X className="w-3 h-3 text-secondaryText hover:text-charcoal" />
                  </button>
                </span>
              )}
              {selectedPriceRange !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-subtleBorder text-xs text-charcoal rounded-sm">
                  <span>Price: {selectedPriceRange}</span>
                  <button type="button" onClick={() => setSelectedPriceRange('all')} aria-label="Remove price filter">
                    <X className="w-3 h-3 text-secondaryText hover:text-charcoal" />
                  </button>
                </span>
              )}
              {inStockOnly && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-subtleBorder text-xs text-charcoal rounded-sm">
                  <span>In Stock Only</span>
                  <button type="button" onClick={() => setInStockOnly(false)} aria-label="Remove in-stock filter">
                    <X className="w-3 h-3 text-secondaryText hover:text-charcoal" />
                  </button>
                </span>
              )}
            </div>
          )}

          {/* Book Cards Grid */}
          {filteredBooks.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white border border-subtleBorder rounded-sm p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-parchment-light mx-auto flex items-center justify-center text-secondaryText">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-2xl text-charcoal">
                No literary works match your query
              </h3>
              <p className="text-xs text-secondaryText max-w-md mx-auto leading-relaxed">
                We could not find any titles matching the criteria you specified. Try loosening your search terms or resetting the discipline filters.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-5 py-2.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE FILTER MODAL */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-charcoal/50" onClick={() => setMobileFilterOpen(false)} />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-xs bg-paper p-6 overflow-y-auto space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-subtleBorder">
                <h3 className="font-serif text-lg text-charcoal">Filter Catalog</h3>
                <button type="button" onClick={() => setMobileFilterOpen(false)}>
                  <X className="w-5 h-5 text-secondaryText" />
                </button>
              </div>

              {/* Disciplines */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-secondaryText">Discipline</p>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.value);
                        setMobileFilterOpen(false);
                      }}
                      className={`w-full text-left p-2 text-xs rounded-xs ${
                        selectedCategory === cat.value
                          ? 'bg-burgundy text-paper font-semibold'
                          : 'text-charcoal hover:bg-stone-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-2.5 bg-charcoal text-paper text-xs uppercase tracking-wider font-medium rounded-sm"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-secondaryText font-serif">
          Curating the literary vault...
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
