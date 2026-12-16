-- Safarna Transportation - Supabase PostgreSQL Schema
-- Run this SQL in your Supabase Project -> SQL Editor

-- 1. Bookings Table (Employee Shuttles & Tourist/Private Trips)
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  purpose TEXT NOT NULL DEFAULT 'trip' CHECK (purpose IN ('employee', 'trip')),
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('limousine', 'hiace', 'coaster', 'coach50')),
  from_gov TEXT NOT NULL,
  to_gov TEXT NOT NULL,
  trip_date TEXT NOT NULL,
  trip_time TEXT NOT NULL,
  trip_type TEXT NOT NULL DEFAULT 'oneWay' CHECK (trip_type IN ('oneWay', 'roundTrip')),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  estimated_price NUMERIC(12, 2) DEFAULT 0,
  driver_id TEXT DEFAULT NULL,
  vehicle_id TEXT DEFAULT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Corporate Employee Shuttle Contracts Table
CREATE TABLE IF NOT EXISTS public.corporate_contracts (
  id TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  route_from TEXT NOT NULL,
  route_to TEXT NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('limousine', 'hiace', 'coaster', 'coach50')),
  vehicles_count INTEGER NOT NULL DEFAULT 1,
  shift_time TEXT NOT NULL DEFAULT '08:00',
  monthly_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'ended')),
  start_date TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Fleet Vehicles Table
CREATE TABLE IF NOT EXISTS public.vehicles (
  id TEXT PRIMARY KEY,
  plate_number TEXT NOT NULL,
  model_name TEXT NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('limousine', 'hiace', 'coaster', 'coach50')),
  capacity INTEGER NOT NULL DEFAULT 4,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'on_trip', 'maintenance')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Drivers / Captains Table
CREATE TABLE IF NOT EXISTS public.drivers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  license_number TEXT DEFAULT '',
  assigned_vehicle_id TEXT DEFAULT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'off_duty')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Site Settings Table (Single Row id = 1)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  receiver_email TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '01212403884',
  contact_whatsapp TEXT DEFAULT '201212403884',
  facebook_url TEXT DEFAULT 'https://www.facebook.com/share/1Hr1VmMPCA/',
  hero_video_url TEXT DEFAULT 'https://assets.mixkit.co/videos/preview/mixkit-highway-traffic-at-night-from-above-42404-large.mp4',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Enable Row Level Security (RLS) with open policies for server/anon access
-- (For stricter security, use SUPABASE_SERVICE_ROLE_KEY on the server)
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.corporate_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on bookings" ON public.bookings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on corporate_contracts" ON public.corporate_contracts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on vehicles" ON public.vehicles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on drivers" ON public.drivers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on site_settings" ON public.site_settings FOR ALL USING (true) WITH CHECK (true);

-- 6. Gallery Photos Table
CREATE TABLE IF NOT EXISTS public.gallery_photos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'fleet',
  image_data TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Gallery Categories / Filters Table
CREATE TABLE IF NOT EXISTS public.gallery_categories (
  id TEXT PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all on gallery_photos" ON public.gallery_photos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on gallery_categories" ON public.gallery_categories FOR ALL USING (true) WITH CHECK (true);

-- Helpful Indexes
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON public.corporate_contracts(status);
