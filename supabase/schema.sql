-- Supabase / Postgres schema for ONEBE NEWS

-- Articles
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY,
  title text NOT NULL,
  subtitle text,
  content text NOT NULL,
  category text NOT NULL,
  author text,
  image_url text,
  published_date timestamptz DEFAULT now(),
  updated_date timestamptz DEFAULT now(),
  views integer DEFAULT 0,
  featured boolean DEFAULT false,
  status text DEFAULT 'published'
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY,
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Users
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  username text NOT NULL UNIQUE,
  email text NOT NULL UNIQUE,
  password text NOT NULL,
  role text DEFAULT 'user',
  created_at timestamptz DEFAULT now()
);

-- Donations
CREATE TABLE IF NOT EXISTS donations (
  id uuid PRIMARY KEY,
  stripe_payment_intent_id text UNIQUE,
  donor_name text,
  donor_email text NOT NULL,
  amount integer NOT NULL,
  currency text DEFAULT 'USD',
  donation_type text DEFAULT 'once',
  is_anonymous boolean DEFAULT false,
  status text DEFAULT 'pending',
  payment_method text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY,
  subscriber_email text NOT NULL UNIQUE,
  subscription_date timestamptz DEFAULT now(),
  is_active boolean DEFAULT true,
  stripe_subscription_id text,
  plan_type text DEFAULT 'monthly'
);
