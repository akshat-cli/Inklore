export type BookCategory =
  | 'academic'
  | 'fiction'
  | 'non-fiction'
  | 'poetry'
  | 'philosophy'
  | 'classics';

export type BookFormat = 'Paperback' | 'Hardcover' | 'E-Book';

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  authorBio?: string;
  isbn: string;
  description: string;
  price: number; // in INR rupees
  originalPrice?: number;
  coverImage: string;
  genre: string;
  category: BookCategory;
  tags: string[];
  format: BookFormat;
  pages: number;
  language: string;
  publisher: string;
  publishedYear: number;
  stock: number;
  rating: number;
  reviewCount: number;
  featured?: boolean;
  editorsPick?: boolean;
  isNewArrival?: boolean;
}

export interface Review {
  id: string;
  bookId: string;
  userId: string;
  userName: string;
  rating: number; // 1 to 5
  title: string;
  content: string;
  createdAt: string;
  verifiedPurchase?: boolean;
  isEditorialSeed?: boolean;
}

export interface CartItem {
  bookId: string;
  book: Book;
  quantity: number;
}

export interface Address {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed';
export type PaymentMethod = 'demo' | 'razorpay';

export interface OrderItem {
  bookId: string;
  title: string;
  author: string;
  price: number;
  quantity: number;
  coverImage: string;
}

export interface Order {
  id: string;
  userId: string;
  customerEmail: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  paymentId?: string;
  shippingAddress: Address;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  wishlist: string[];
  addresses: Address[];
}
