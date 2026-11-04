import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { AuthModal } from '@/components/auth/AuthModal';

export const metadata: Metadata = {
  title: 'INKLORE — Virtual Bookstore | Every Story Leaves a Mark',
  description:
    'A thoughtfully curated digital bookstore for students, researchers, and book lovers. Explore academic computing, timeless literary classics, philosophy, and poetry.',
  keywords: [
    'bookstore',
    'academic books',
    'literature',
    'computer science textbooks',
    'philosophy',
    'poetry',
    'Inklore',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-paper text-charcoal antialiased selection:bg-burgundy selection:text-paper font-sans">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <CartDrawer />
            <AuthModal />
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
