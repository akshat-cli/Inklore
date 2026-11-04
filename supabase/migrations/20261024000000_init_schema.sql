-- INKLORE — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Created for academic full-stack portfolio & production readiness

-- 1. Profiles Table (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Books Catalog Table
create table if not exists public.books (
  id text primary key,
  title text not null,
  subtitle text,
  author text not null,
  author_bio text,
  isbn text not null unique,
  description text not null,
  price integer not null check (price >= 0),
  original_price integer check (original_price >= price),
  cover_image text not null,
  genre text not null,
  category text not null check (category in ('academic', 'fiction', 'non-fiction', 'poetry', 'philosophy', 'classics')),
  tags text[] default array[]::text[],
  format text not null default 'Paperback' check (format in ('Paperback', 'Hardcover', 'E-Book')),
  pages integer not null default 0,
  language text not null default 'English',
  publisher text not null,
  published_year integer not null,
  stock integer not null default 0 check (stock >= 0),
  rating numeric(3, 2) default 5.0,
  review_count integer default 0,
  featured boolean default false,
  editors_pick boolean default false,
  is_new_arrival boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Reviews Table
create table if not exists public.reviews (
  id text primary key,
  book_id text not null references public.books(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Orders Table
create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  subtotal integer not null check (subtotal >= 0),
  shipping integer not null default 0,
  tax integer not null default 0,
  total integer not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  payment_method text not null default 'demo' check (payment_method in ('demo', 'razorpay')),
  payment_id text,
  shipping_address jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Order Items Table
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  book_id text not null references public.books(id),
  title text not null,
  author text not null,
  price integer not null,
  quantity integer not null check (quantity > 0),
  cover_image text not null
);

-- 6. Wishlists Table
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null references public.books(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, book_id)
);

-- Enable Row Level Security (RLS) on all tables
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.reviews enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wishlists enable row level security;

-- Helper function to check if current user is admin
create or replace function public.is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- RLS POLICIES

-- Profiles: Users can view their own profile, admins can view all.
-- Users cannot escalate their own role.
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile except role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create policy "Admins can manage all profiles"
  on public.profiles for all
  using (public.is_admin());

-- Books: Anyone can read, only admin can insert/update/delete
create policy "Books are viewable by everyone"
  on public.books for select using (true);

create policy "Admins can manage books"
  on public.books for all
  using (public.is_admin());

-- Reviews: Anyone can read, authenticated can insert their own, update/delete own
create policy "Reviews are viewable by everyone"
  on public.reviews for select using (true);

create policy "Users can insert their own reviews"
  on public.reviews for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own reviews"
  on public.reviews for update
  using (auth.uid() = user_id);

create policy "Users can delete their own reviews or admin can moderate"
  on public.reviews for delete
  using (auth.uid() = user_id or public.is_admin());

-- Orders: Users can read their own orders; admins can read all orders
create policy "Users can read own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can insert own orders or guest orders"
  on public.orders for insert
  with check (user_id is null or user_id = auth.uid() or public.is_admin());

create policy "Admins can update order statuses"
  on public.orders for update
  using (public.is_admin());

-- Order Items: Linked to order visibility
create policy "Users can read own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and (orders.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "Order items can be created with orders"
  on public.order_items for insert
  with check (true);

-- Wishlist: Users can view and manage their own wishlist
create policy "Users manage own wishlist"
  on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
