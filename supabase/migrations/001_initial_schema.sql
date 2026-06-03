-- ChurchHub initial schema

CREATE TYPE user_role AS ENUM ('admin', 'member');
CREATE TYPE member_status AS ENUM ('active', 'archived');

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role user_role NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Members
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  status member_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Groups
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Group membership
CREATE TABLE group_members (
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (group_id, member_id)
);

-- Events
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  location TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Event attendance
CREATE TABLE event_attendance (
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (event_id, member_id)
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Admin check helper
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_attendance ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (public.is_admin());

-- Members policies
CREATE POLICY "Authenticated users can view members" ON members
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert members" ON members
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update members" ON members
  FOR UPDATE TO authenticated USING (public.is_admin());

CREATE POLICY "Admins can delete members" ON members
  FOR DELETE TO authenticated USING (public.is_admin());

-- Groups policies
CREATE POLICY "Authenticated users can view groups" ON groups
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert groups" ON groups
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update groups" ON groups
  FOR UPDATE TO authenticated USING (public.is_admin());

CREATE POLICY "Admins can delete groups" ON groups
  FOR DELETE TO authenticated USING (public.is_admin());

-- Group members policies
CREATE POLICY "Authenticated users can view group_members" ON group_members
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert group_members" ON group_members
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete group_members" ON group_members
  FOR DELETE TO authenticated USING (public.is_admin());

-- Events policies
CREATE POLICY "Authenticated users can view events" ON events
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert events" ON events
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update events" ON events
  FOR UPDATE TO authenticated USING (public.is_admin());

CREATE POLICY "Admins can delete events" ON events
  FOR DELETE TO authenticated USING (public.is_admin());

-- Event attendance policies
CREATE POLICY "Authenticated users can view attendance" ON event_attendance
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert attendance" ON event_attendance
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete attendance" ON event_attendance
  FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY "Admins can update attendance" ON event_attendance
  FOR UPDATE TO authenticated USING (public.is_admin());

-- Indexes
CREATE INDEX idx_members_status ON members(status);
CREATE INDEX idx_members_name ON members(last_name, first_name);
CREATE INDEX idx_events_date ON events(event_date);
