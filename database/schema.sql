-- Supabase PostgreSQL Schema for Provision Store POS

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Stores Table
CREATE TABLE IF NOT EXISTS public.stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  store_name TEXT NOT NULL DEFAULT 'Sri Lakshmi Provision Store',
  sub_title TEXT DEFAULT 'General & Provision Store',
  address TEXT NOT NULL DEFAULT '45 Market Road, Electronic City, Bengaluru',
  phone TEXT DEFAULT '9876543210',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Products Catalog Table
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  stock INT DEFAULT 100,
  category TEXT DEFAULT 'General',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Orders / Receipts Table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  receipt_no TEXT UNIQUE NOT NULL,
  customer_name TEXT DEFAULT 'manu',
  customer_phone TEXT DEFAULT '7584628451',
  subtotal NUMERIC(10,2) NOT NULL,
  discount NUMERIC(10,2) DEFAULT 0,
  grand_total NUMERIC(10,2) NOT NULL,
  payment_mode TEXT DEFAULT 'CASH',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Order Items Table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  quantity INT NOT NULL,
  total NUMERIC(10,2) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Sample Default Products Insert
INSERT INTO public.products (name, price, stock) VALUES
  ('Basmati Rice 5kg', 450.00, 50),
  ('Fresh Milk 1L', 60.00, 100),
  ('Cashew Nuts 250g', 220.00, 30),
  ('Tata Salt 1kg', 28.00, 200),
  ('Refined Oil 1L', 145.00, 80),
  ('Sugar 1kg', 44.00, 150)
ON CONFLICT DO NOTHING;
