import React from 'react';
import Link from 'next/link';
import { BookOpen, MapPin, Mail, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-charcoal text-paper border-t border-stone-800 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="inline-block">
              <span className="font-serif text-3xl tracking-tight text-paper hover:text-parchment transition-colors">
                INKLORE
              </span>
              <p className="text-[11px] uppercase tracking-widest text-parchment font-sans mt-0.5">
                Every story leaves a mark.
              </p>
            </Link>
            <p className="text-xs text-stone-400 leading-relaxed font-light">
              An independent virtual bookstore designed for students, researchers, and discerning readers. Curated with editorial care and built with full-stack academic precision.
            </p>
            <div className="pt-2 text-xs text-parchment flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-parchment shrink-0" />
              <span>Independent Booksellers Sanctuary</span>
            </div>
          </div>

          {/* Catalog Col */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm tracking-wider uppercase text-parchment font-semibold">
              The Library
            </h4>
            <ul className="space-y-2 text-xs text-stone-300 font-light">
              <li>
                <Link href="/books?category=academic" className="hover:text-paper transition-colors">
                  Academic & Computing
                </Link>
              </li>
              <li>
                <Link href="/books?category=classics" className="hover:text-paper transition-colors">
                  Literary Classics & Editions
                </Link>
              </li>
              <li>
                <Link href="/books?category=philosophy" className="hover:text-paper transition-colors">
                  Philosophy & Critical Theory
                </Link>
              </li>
              <li>
                <Link href="/books?category=poetry" className="hover:text-paper transition-colors">
                  Poetry & Epistolary Works
                </Link>
              </li>
              <li>
                <Link href="/books" className="hover:text-paper transition-colors">
                  Complete Bookstore Catalog
                </Link>
              </li>
            </ul>
          </div>

          {/* Reader Services */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm tracking-wider uppercase text-parchment font-semibold">
              Reader Services
            </h4>
            <ul className="space-y-2 text-xs text-stone-300 font-light">
              <li>
                <Link href="/account?tab=orders" className="hover:text-paper transition-colors">
                  Order Tracking & History
                </Link>
              </li>
              <li>
                <Link href="/account?tab=wishlist" className="hover:text-paper transition-colors">
                  Personal Reading Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-paper transition-colors">
                  Shopping Satchel
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-parchment transition-colors text-stone-400">
                  Curator Administration
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic Architecture & Standards */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm tracking-wider uppercase text-parchment font-semibold">
              Academic Project Notes
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed font-light">
              Built with Next.js 14 App Router, TypeScript, Supabase PostgreSQL with Row Level Security, and content-based recommendation logic.
            </p>
            <div className="pt-2 text-xs text-stone-400">
              <p className="text-[11px] text-parchment">Server-verified transactions &bull; WCAG 2.2 AA</p>
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 font-light gap-4">
          <p>&copy; {new Date().getFullYear()} INKLORE Virtual Bookstore. All rights reserved.</p>
          <div className="flex items-center space-x-6 text-stone-400">
            <span>Built for academic excellence & genuine craft</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
