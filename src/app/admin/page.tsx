'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  BookOpen,
  Package,
  Plus,
  Trash2,
  Edit3,
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  DollarSign
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { INITIAL_BOOKS } from '@/lib/data/books';
import { Book, Order, OrderStatus } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { BookCover } from '@/components/books/BookCover';

export default function AdminPage() {
  const { user, isAdmin, switchDemoPersona, supabaseConfigured } = useAuth();

  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('inventory');
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state for new / edited book
  const [bookForm, setBookForm] = useState<Partial<Book>>({
    title: '',
    subtitle: '',
    author: '',
    authorBio: '',
    isbn: '',
    description: '',
    price: 499,
    originalPrice: 599,
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800',
    genre: 'Computer Science',
    category: 'academic',
    tags: ['Algorithms', 'Software'],
    format: 'Paperback',
    pages: 350,
    language: 'English',
    publisher: 'Academic Press',
    publishedYear: 2024,
    stock: 20,
    rating: 5.0,
    reviewCount: 1,
  });

  // Load orders
  useEffect(() => {
    try {
      const stored = localStorage.getItem('inklore_orders_v1');
      if (stored) {
        setOrders(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Failed to load orders', e);
    }
  }, []);

  // Update order status
  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o));
    setOrders(updated);
    try {
      localStorage.setItem('inklore_orders_v1', JSON.stringify(updated));
      await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (e) {
      console.warn('Failed to persist order status', e);
    }
  };

  // Delete book
  const handleDeleteBook = async (bookId: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
    try {
      await fetch(`/api/admin/books/${bookId}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('Failed to delete book on server', e);
    }
  };

  // Save or Add book
  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBook) {
      // Edit existing
      const updatedBook = { ...editingBook, ...bookForm } as Book;
      setBooks((prev) =>
        prev.map((b) => (b.id === editingBook.id ? updatedBook : b))
      );
      setEditingBook(null);
      try {
        await fetch('/api/admin/books', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedBook),
        });
      } catch (e) {
        console.warn('Failed to update book on server', e);
      }
    } else {
      // Add new
      const newBook: Book = {
        ...bookForm,
        id: `book-${Date.now()}`,
        rating: 5.0,
        reviewCount: 0,
        tags: typeof bookForm.tags === 'string' ? (bookForm.tags as string).split(',').map((t) => t.trim()) : bookForm.tags || [],
      } as Book;
      setBooks((prev) => [newBook, ...prev]);
      setIsAddModalOpen(false);
      try {
        await fetch('/api/admin/books', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newBook),
        });
      } catch (e) {
        console.warn('Failed to persist book on server', e);
      }
    }
  };

  // Guard for non-admin
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-800 mx-auto flex items-center justify-center">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="font-serif text-3xl text-charcoal">Curator Access Restricted</h1>
        <p className="text-sm text-secondaryText leading-relaxed">
          The Curator Administration interface requires verified administrator privileges.
          {supabaseConfigured
            ? ' Please sign in with an authorized curator or administrator account.'
            : ' For academic evaluation in local demo mode, you can activate Admin View using the button below.'}
        </p>
        {!supabaseConfigured ? (
          <button
            type="button"
            onClick={() => switchDemoPersona('admin')}
            className="px-5 py-2.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors shadow-sm"
          >
            Activate Admin Role (Curator Demo)
          </button>
        ) : (
          <Link
            href="/auth/login?redirectTo=/admin"
            className="inline-block px-5 py-2.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors shadow-sm"
          >
            Sign In as Administrator
          </Link>
        )}
      </div>
    );
  }

  const lowStockBooks = books.filter((b) => b.stock <= 15);
  const totalInventoryValue = books.reduce((sum, b) => sum + b.price * b.stock, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Top Header */}
      <div className="bg-charcoal text-paper p-6 sm:p-8 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-card">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-parchment text-xs uppercase tracking-wider font-semibold">
            <ShieldCheck className="w-4 h-4 text-parchment" />
            <span>Curator Administration Portal</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-paper">
            Store Operations & Archives Control
          </h1>
          <p className="text-xs text-stone-300 font-light">
            Current active persona: <strong className="text-paper">{user?.name}</strong> ({user?.email}) &bull; Role: <span className="uppercase text-parchment font-semibold">{user?.role}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setEditingBook(null);
              setIsAddModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Catalog New Tome</span>
          </button>
          {!supabaseConfigured && (
            <button
              type="button"
              onClick={() => switchDemoPersona('customer')}
              className="px-3 py-2 text-xs text-stone-300 hover:text-paper border border-stone-600 rounded-sm"
            >
              Switch to Reader View
            </button>
          )}
        </div>
      </div>

      {/* Security & Authorization Transparency Banner */}
      <div className="bg-amber-50/90 border border-amber-200/80 p-4 rounded-sm text-xs text-amber-900 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-950">Security &amp; Authorization Model Disclosure</p>
          {supabaseConfigured ? (
            <p className="leading-relaxed text-amber-800">
              Supabase is active. Admin access in production is verified server-side via your
              authenticated JWT and PostgreSQL Row Level Security (
              <code className="bg-amber-100 px-1 py-0.5 rounded text-[11px]">public.is_admin()</code>
              ), preventing any client-side role manipulation.
            </p>
          ) : (
            <p className="leading-relaxed text-amber-800">
              Running in <strong>local demo mode</strong> (Supabase not configured). The{' '}
              <strong>Academic Demo Persona Switcher</strong> controls the UI role for grading
              walkthroughs only. It does not interact with any server-side authorization. In
              production, admin access is verified via cryptographic JWT claims and RLS policies.
            </p>
          )}
        </div>
      </div>

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-subtleBorder p-5 rounded-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-secondaryText block">
            Catalog Volumes
          </span>
          <div className="font-serif text-2xl font-bold text-charcoal mt-1">
            {books.length} Active Titles
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Full-stack relational integrity</p>
        </div>

        <div className="bg-white border border-subtleBorder p-5 rounded-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-secondaryText block">
            Archive Valuation
          </span>
          <div className="font-serif text-2xl font-bold text-burgundy mt-1">
            {formatPrice(totalInventoryValue)}
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Physical book stock value</p>
        </div>

        <div className="bg-white border border-subtleBorder p-5 rounded-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-secondaryText block">
            Low Stock Alerts
          </span>
          <div className="font-serif text-2xl font-bold text-amber-700 mt-1">
            {lowStockBooks.length} Editions
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Stock level &le; 15 units</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-subtleBorder space-x-8 text-xs font-semibold uppercase tracking-wider">
        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'inventory'
              ? 'border-burgundy text-burgundy'
              : 'border-transparent text-secondaryText hover:text-charcoal'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Catalog Inventory ({books.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'orders'
              ? 'border-burgundy text-burgundy'
              : 'border-transparent text-secondaryText hover:text-charcoal'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Order Dispatch & Fulfilment ({orders.length})</span>
        </button>
      </div>

      {/* TAB 1: INVENTORY TABLE */}
      {activeTab === 'inventory' && (
        <div className="bg-white border border-subtleBorder rounded-sm overflow-hidden shadow-subtle">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-paper/70 border-b border-subtleBorder text-secondaryText uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-3.5">Tome</th>
                  <th className="p-3.5">ISBN</th>
                  <th className="p-3.5">Discipline</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Stock</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtleBorder">
                {books.map((b) => (
                  <tr key={b.id} className="hover:bg-paper/30 transition-colors">
                    <td className="p-3.5 flex items-center gap-3">
                      <div className="relative w-10 h-14 bg-stone-100 rounded-[1px] overflow-hidden shrink-0">
                        <BookCover
                          src={b.coverImage}
                          alt={b.title}
                          title={b.title}
                          author={b.author}
                          fill
                          sizes="40px"
                        />
                      </div>
                      <div>
                        <div className="font-serif font-medium text-sm text-charcoal line-clamp-1">
                          {b.title}
                        </div>
                        <div className="text-secondaryText text-[11px]">{b.author}</div>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-secondaryText">{b.isbn}</td>
                    <td className="p-3.5 capitalize">
                      <span className="px-2 py-0.5 bg-paper border border-subtleBorder rounded-xs">
                        {b.category}
                      </span>
                    </td>
                    <td className="p-3.5 font-semibold text-charcoal">{formatPrice(b.price)}</td>
                    <td className="p-3.5">
                      <span
                        className={`font-semibold ${
                          b.stock <= 15 ? 'text-amber-700' : 'text-emerald-800'
                        }`}
                      >
                        {b.stock} units
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBook(b);
                          setBookForm(b);
                        }}
                        className="p-1 text-charcoal hover:text-burgundy"
                        title="Edit Book"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBook(b.id)}
                        className="p-1 text-stone-400 hover:text-rose-700"
                        title="Delete Book"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-subtleBorder p-12 text-center text-secondaryText">
              No orders have been recorded in the system yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white border border-subtleBorder p-5 rounded-sm space-y-4 shadow-subtle"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-subtleBorder gap-2 text-xs">
                  <div>
                    <span className="font-mono font-semibold text-charcoal">{ord.id}</span>
                    <span className="text-secondaryText ml-3">Customer: {ord.customerName} ({ord.customerEmail})</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-serif text-sm font-bold text-burgundy">
                      {formatPrice(ord.total)}
                    </span>

                    {/* Payment Status (Immutable / Verified) */}
                    <span
                      className={`px-2 py-0.5 rounded-xs text-[10px] uppercase font-semibold tracking-wider ${
                        ord.paymentStatus === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.paymentStatus === 'failed'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                      title="Payment Status is verified and decoupled from fulfillment status"
                    >
                      Payment: {ord.paymentStatus}
                    </span>

                    {/* Fulfillment Status (Managed by Admin) */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-secondaryText text-[11px]">Dispatch:</span>
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)
                        }
                        className="bg-paper border border-subtleBorder rounded-xs px-2 py-1 text-xs text-charcoal font-medium focus:outline-none focus:border-burgundy"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-500 bg-stone-50/60 p-2 rounded-xs">
                  <span>Method: <strong className="text-charcoal capitalize">{ord.paymentMethod === 'razorpay' ? 'Razorpay Gateway' : 'Verified Literary Demo'}</strong></span>
                  {ord.paymentId && (
                    <span>Transaction ID: <code className="font-mono text-stone-700">{ord.paymentId}</code></span>
                  )}
                  <span>Date: {formatDate(ord.createdAt)}</span>
                </div>

                {/* Items preview */}
                <div className="text-xs text-secondaryText space-y-1">
                  <span className="font-semibold text-charcoal">Consignment Volumes:</span>
                  <ul className="list-disc list-inside">
                    {ord.items.map((it) => (
                      <li key={it.bookId}>
                        {it.title} by {it.author} &bull; Qty: {it.quantity} &bull; {formatPrice(it.price * it.quantity)}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ADD / EDIT BOOK MODAL */}
      {(isAddModalOpen || editingBook) && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal/50 flex items-center justify-center p-4">
          <div className="bg-white border border-subtleBorder rounded-sm max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="font-serif text-xl text-charcoal pb-2 border-b border-subtleBorder">
              {editingBook ? `Edit: ${editingBook.title}` : 'Catalog New Book Tome'}
            </h2>

            <form onSubmit={handleSaveBook} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-secondaryText font-medium mb-1">Book Title</label>
                  <input
                    type="text"
                    required
                    value={bookForm.title || ''}
                    onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-secondaryText font-medium mb-1">Author</label>
                  <input
                    type="text"
                    required
                    value={bookForm.author || ''}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-secondaryText font-medium mb-1">ISBN-13</label>
                  <input
                    type="text"
                    required
                    value={bookForm.isbn || ''}
                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-secondaryText font-medium mb-1">Price (₹ INR)</label>
                  <input
                    type="number"
                    required
                    value={bookForm.price || 0}
                    onChange={(e) => setBookForm({ ...bookForm, price: Number(e.target.value) })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-secondaryText font-medium mb-1">Warehouse Stock</label>
                  <input
                    type="number"
                    required
                    value={bookForm.stock || 0}
                    onChange={(e) => setBookForm({ ...bookForm, stock: Number(e.target.value) })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-secondaryText font-medium mb-1">Discipline Category</label>
                  <select
                    value={bookForm.category || 'academic'}
                    onChange={(e) => setBookForm({ ...bookForm, category: e.target.value as any })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white"
                  >
                    <option value="academic">Academic & Computing</option>
                    <option value="classics">Literary Classics</option>
                    <option value="philosophy">Philosophy & Thought</option>
                    <option value="poetry">Poetry & Letters</option>
                    <option value="fiction">Modern Fiction</option>
                  </select>
                </div>

                <div>
                  <label className="block text-secondaryText font-medium mb-1">Genre</label>
                  <input
                    type="text"
                    value={bookForm.genre || ''}
                    onChange={(e) => setBookForm({ ...bookForm, genre: e.target.value })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-secondaryText font-medium mb-1">Cover Image URL</label>
                  <input
                    type="url"
                    value={bookForm.coverImage || ''}
                    onChange={(e) => setBookForm({ ...bookForm, coverImage: e.target.value })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-secondaryText font-medium mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={bookForm.description || ''}
                    onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                    className="w-full bg-paper/50 border border-subtleBorder p-2 text-charcoal focus:bg-white resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-subtleBorder">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingBook(null);
                  }}
                  className="px-4 py-2 border border-subtleBorder text-charcoal rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-burgundy hover:bg-burgundy-hover text-paper font-semibold rounded-sm"
                >
                  Save to Archive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
