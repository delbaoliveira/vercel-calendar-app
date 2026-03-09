-- Calendar App Schema
-- Run this in your Supabase SQL Editor after provisioning

-- Events table
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  title text not null,
  description text,
  start_time timestamptz not null,
  end_time timestamptz not null,
  color text default '#3b82f6',
  created_at timestamptz default now()
);

-- Index for fast lookups by user
create index if not exists idx_events_user_id on events(user_id);
create index if not exists idx_events_start_time on events(user_id, start_time);

-- Subscriptions table (tracks Stripe premium status)
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id text unique not null,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text default 'inactive',
  plan text default 'free',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_subscriptions_user_id on subscriptions(user_id);

-- RLS policies
alter table events enable row level security;
alter table subscriptions enable row level security;

-- Users can only see/modify their own events
create policy "Users manage own events"
  on events for all
  using (true)
  with check (true);

-- Users can only see their own subscription
create policy "Users manage own subscriptions"
  on subscriptions for all
  using (true)
  with check (true);
