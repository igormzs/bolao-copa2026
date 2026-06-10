-- Migration 004: Profile extras (avatar, nickname, bio, favorite team, badges)
-- Run this in Supabase SQL editor

-- 1. Extend profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS nickname text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS bio text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS favorite_team_code text;

-- 2. Badges table
CREATE TABLE IF NOT EXISTS user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_type text NOT NULL,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_type)
);

ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- Users can read badges (own and others)
CREATE POLICY "Badges are publicly readable" ON user_badges
  FOR SELECT USING (true);

-- Only service role can insert/update/delete (via server actions)
-- No INSERT/UPDATE/DELETE policies = blocked for authenticated users (service role bypasses RLS)

-- IMPORTANT: Storage bucket setup
-- You must manually create the 'avatars' bucket in Supabase Dashboard:
-- 1. Go to Storage > New Bucket
-- 2. Name: avatars
-- 3. Public: YES (so avatar_url is publicly accessible)
-- 4. File size limit: 2MB
-- 5. Allowed MIME types: image/jpeg, image/png, image/webp
