'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  ShieldCheck,
  BookOpen,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { INITIAL_BOOKS } from '@/lib/data/books';
import { Book } from '@/types';
import { formatPrice } from '@/lib/utils';
import { BookCover } from '@/components/books/BookCover';

export function Navbar() {
  const router = useRouter();
  const { totalItems, setIsCartOpen, wishlist } = useCart();
  const { user, isAdmin, logout, switchDemoPersona, supabaseConfigured, openAuthModal } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  // Live search filtering
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const matches = INITIAL_BOOKS.filter(
      (b) =>
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query) ||
        b.isbn.toLowerCase().includes(query) ||
        b.genre.toLowerCase().includes(query) ||
        b.category.toLowerCase().includes(query) ||
        b.tags.some((t) => t.toLowerCase().includes(query))
    ).slice(0, 5);

    setSearchResults(matches);
  }, [searchQuery]);

  // Click outside listener for search & account dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false);
      }
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchFocused(false);
      router.push(`/books?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-md border-b border-subtleBorder transition-colors">
      {/* Top Banner for Academic & Editorial Context */}
      <div className="bg-charcoal text-paper text-[11px] py-1.5 px-4 tracking-wide font-light flex items-center justify-between gap-3">
        <div className="flex-1 text-center sm:text-left flex items-center justify-center sm:justify-start gap-2.5">
          <span>Literary curation meets academic precision. Every story leaves a mark.</span>
          <span className="hidden md:inline text-parchment">•</span>
          <span className="hidden md:inline text-stone-300">Complimentary shipping on orders above ₹999</span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {isAdmin ? (
            <Link
              href="/admin"
              className="bg-burgundy text-paper px-2 py-0.5 text-[10px] uppercase font-semibold rounded-xs hover:bg-burgundy-hover transition-colors"
            >
              Curator Portal Active
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('admin')}
              className="text-stone-300 hover:text-paper text-[10px] uppercase tracking-wider underline underline-offset-2 flex items-center gap-1 transition-colors"
            >
              <ShieldCheck className="w-3 h-3 text-parchment" />
              <span>Admin Portal Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-charcoal hover:text-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy rounded-sm"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo & Tagline */}
          <div className="flex-1 md:flex-initial flex items-center">
            <Link href="/" className="group flex flex-col">
              <span className="font-serif text-2xl sm:text-3xl tracking-tight text-charcoal group-hover:text-burgundy transition-colors">
                INKLORE
              </span>
              <span className="text-[10px] tracking-widest text-secondaryText uppercase -mt-1 font-sans">
                Virtual Bookstore
              </span>
            </Link>
          </div>

          {/* Desktop Search Bar */}
          <div
            ref={searchContainerRef}
            className="hidden md:block flex-1 max-w-md mx-6 relative"
          >
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                placeholder="Search by title, author, genre, or ISBN..."
                className="w-full bg-white/80 border border-subtleBorder rounded-full py-2 pl-10 pr-4 text-sm text-charcoal placeholder-secondaryText focus:bg-white focus:border-burgundy focus:ring-1 focus:ring-burgundy focus:outline-none transition-all"
                aria-label="Search bookstore catalog"
              />
              <Search className="w-4 h-4 text-secondaryText absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </form>

            {/* Live Search Results Dropdown */}
            {isSearchFocused && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-subtleBorder rounded-md shadow-dropdown overflow-hidden z-50">
                <div className="p-2 border-b border-subtleBorder bg-paper/50 text-[11px] text-secondaryText uppercase tracking-wider font-semibold">
                  Catalog Matches ({searchResults.length})
                </div>
                <div className="divide-y divide-subtleBorder/50">
                  {searchResults.map((book) => (
                    <Link
                      key={book.id}
                      href={`/books/${book.id}`}
                      onClick={() => setIsSearchFocused(false)}
                      className="p-3 flex items-center gap-3 hover:bg-paper transition-colors group"
                    >
                      <div className="w-10 h-14 relative bg-stone-100 shrink-0 rounded-[1px] overflow-hidden">
                        <BookCover
                          src={book.coverImage}
                          alt={book.title}
                          title={book.title}
                          author={book.author}
                          fill
                          sizes="40px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-sm text-charcoal group-hover:text-burgundy truncate">
                          {book.title}
                        </p>
                        <p className="text-xs text-secondaryText truncate">
                          {book.author} • <span className="italic">{book.genre}</span>
                        </p>
                      </div>
                      <div className="text-sm font-semibold text-charcoal shrink-0">
                        {formatPrice(book.price)}
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="p-2 text-center bg-stone-50 border-t border-subtleBorder">
                  <Link
                    href={`/books?q=${encodeURIComponent(searchQuery)}`}
                    onClick={() => setIsSearchFocused(false)}
                    className="text-xs text-burgundy font-medium hover:underline"
                  >
                    View all matching results →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Action Icons: Wishlist, Account / Auth Modal, Cart */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Wishlist Link */}
            <Link
              href="/account?tab=wishlist"
              className="relative p-2 text-charcoal hover:text-burgundy transition-colors focus:outline-none focus:ring-2 focus:ring-burgundy rounded-sm"
              aria-label={`Wishlist with ${wishlist.length} saved books`}
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-burgundy text-paper text-[10px] font-bold rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* User Account / Sign In State */}
            {user ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className="flex items-center gap-1.5 py-1.5 px-2 border border-subtleBorder bg-white hover:bg-paper text-charcoal hover:text-burgundy transition-colors focus:outline-none focus:ring-2 focus:ring-burgundy rounded-sm"
                  aria-expanded={accountMenuOpen}
                  aria-label="User account menu"
                >
                  <div className="w-6 h-6 rounded-full bg-parchment-light text-charcoal flex items-center justify-center font-serif text-xs font-semibold">
                    {user.name.charAt(0)}
                  </div>
                  <span className="hidden lg:inline text-xs font-medium max-w-[100px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  {isAdmin && (
                    <span className="hidden md:inline text-[9px] uppercase font-bold px-1.5 py-0.2 bg-burgundy text-paper rounded-xs">
                      Admin
                    </span>
                  )}
                  <ChevronDown className="w-3 h-3 text-secondaryText" />
                </button>

                {/* Account Dropdown */}
                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-subtleBorder rounded-md shadow-dropdown py-2 z-50">
                    <div className="px-4 py-2 border-b border-subtleBorder">
                      <p className="text-[10px] text-secondaryText uppercase tracking-wider font-medium">Signed in as</p>
                      <p className="font-serif text-sm font-semibold text-charcoal truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-secondaryText truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-xs font-semibold uppercase tracking-wider bg-parchment-light text-charcoal">
                        Role: {user.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/account?tab=orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="px-4 py-2 text-xs text-charcoal hover:bg-paper flex items-center gap-2"
                      >
                        <BookOpen className="w-4 h-4 text-secondaryText" />
                        <span>Order History & Satchel</span>
                      </Link>
                      <Link
                        href="/account?tab=wishlist"
                        onClick={() => setAccountMenuOpen(false)}
                        className="px-4 py-2 text-xs text-charcoal hover:bg-paper flex items-center gap-2"
                      >
                        <Heart className="w-4 h-4 text-secondaryText" />
                        <span>Reading Wishlist ({wishlist.length})</span>
                      </Link>

                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="px-4 py-2 text-xs text-burgundy font-medium hover:bg-burgundy/10 flex items-center gap-2"
                        >
                          <ShieldCheck className="w-4 h-4 text-burgundy" />
                          <span>Curator Admin Portal</span>
                        </Link>
                      )}
                    </div>

                    {/* Role Switcher for Academic Evaluation (demo mode only) */}
                    {!supabaseConfigured && (
                      <div className="px-4 py-2 border-t border-subtleBorder bg-stone-50/70">
                        <p className="text-[10px] uppercase tracking-wider text-secondaryText font-semibold mb-1.5">
                          Academic Demo Switcher
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => switchDemoPersona('customer')}
                            className={`flex-1 text-[11px] py-1 px-2 rounded-xs border transition-colors ${
                              !isAdmin
                                ? 'bg-charcoal text-paper border-charcoal font-medium'
                                : 'bg-white text-secondaryText border-subtleBorder hover:border-charcoal'
                            }`}
                          >
                            Reader View
                          </button>
                          <button
                            type="button"
                            onClick={() => switchDemoPersona('admin')}
                            className={`flex-1 text-[11px] py-1 px-2 rounded-xs border transition-colors ${
                              isAdmin
                                ? 'bg-burgundy text-paper border-burgundy font-medium'
                                : 'bg-white text-secondaryText border-subtleBorder hover:border-burgundy'
                            }`}
                          >
                            Admin View
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="pt-1 border-t border-subtleBorder">
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setAccountMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-rose-700 hover:bg-rose-50 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="px-3 py-1.5 text-xs font-medium text-charcoal hover:text-burgundy hover:bg-paper border border-subtleBorder/80 rounded-sm transition-colors"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="px-3 py-1.5 text-xs font-semibold bg-burgundy hover:bg-burgundy-hover text-paper rounded-sm shadow-xs transition-colors hidden sm:inline-block"
                >
                  Create Account
                </button>
              </div>
            )}

            {/* Cart Trigger Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 bg-charcoal text-paper hover:bg-burgundy transition-colors rounded-sm flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-burgundy"
              aria-label={`Open shopping cart with ${totalItems} items`}
            >
              <ShoppingBag className="w-4 h-4 text-paper" />
              <span className="text-xs font-medium pr-0.5">{totalItems}</span>
            </button>
          </div>
        </div>

        {/* Secondary Category Navigation Bar */}
        <nav
          className="hidden md:flex items-center space-x-8 py-2.5 border-t border-subtleBorder/70 text-xs tracking-wider uppercase font-medium text-charcoal/80"
          aria-label="Bookstore categories"
        >
          <Link
            href="/books"
            className="hover:text-burgundy transition-colors"
          >
            All Catalog
          </Link>
          <Link
            href="/books?category=academic"
            className="hover:text-burgundy transition-colors"
          >
            Academic & Computing
          </Link>
          <Link
            href="/books?category=classics"
            className="hover:text-burgundy transition-colors"
          >
            Literary Classics
          </Link>
          <Link
            href="/books?category=philosophy"
            className="hover:text-burgundy transition-colors"
          >
            Philosophy & Thought
          </Link>
          <Link
            href="/books?category=poetry"
            className="hover:text-burgundy transition-colors"
          >
            Poetry & Letters
          </Link>
          <Link
            href="/books?category=fiction"
            className="hover:text-burgundy transition-colors"
          >
            Modern Fiction
          </Link>
        </nav>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-subtleBorder bg-paper px-4 pt-3 pb-6 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books, authors, ISBN..."
              className="w-full bg-white border border-subtleBorder rounded-sm py-2 pl-10 pr-4 text-sm text-charcoal"
            />
            <Search className="w-4 h-4 text-secondaryText absolute left-3 top-1/2 -translate-y-1/2" />
          </form>

          <div className="flex flex-col space-y-2 text-sm">
            <Link
              href="/books"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-charcoal hover:text-burgundy font-medium"
            >
              All Catalog
            </Link>
            <Link
              href="/books?category=academic"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-charcoal hover:text-burgundy"
            >
              Academic & Computing
            </Link>
            <Link
              href="/books?category=classics"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-charcoal hover:text-burgundy"
            >
              Literary Classics
            </Link>
            <Link
              href="/books?category=philosophy"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-charcoal hover:text-burgundy"
            >
              Philosophy & Thought
            </Link>
            <Link
              href="/books?category=poetry"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-charcoal hover:text-burgundy"
            >
              Poetry & Letters
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-charcoal hover:text-burgundy font-medium border-t border-subtleBorder pt-2"
            >
              My Account &amp; Satchel Orders
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 text-burgundy font-medium flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Curator Admin Portal</span>
              </Link>
            )}

            {/* Mobile Auth actions */}
            <div className="pt-3 border-t border-subtleBorder flex flex-col gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left py-1.5 text-rose-700 hover:text-rose-800 text-xs font-medium flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({user.name.split(' ')[0]})</span>
                </button>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        openAuthModal('signin');
                        setMobileMenuOpen(false);
                      }}
                      className="py-2 text-center text-xs font-medium text-charcoal bg-white border border-subtleBorder rounded-sm"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openAuthModal('register');
                        setMobileMenuOpen(false);
                      }}
                      className="py-2 text-center text-xs font-semibold bg-burgundy text-paper rounded-sm"
                    >
                      Create Account
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      openAuthModal('admin');
                      setMobileMenuOpen(false);
                    }}
                    className="py-1.5 text-xs text-secondaryText hover:text-charcoal flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-burgundy" />
                    <span>Curator Administrator Sign In</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </header>
  );
}
