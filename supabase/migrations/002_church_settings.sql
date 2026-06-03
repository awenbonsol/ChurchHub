-- ChurchHub church details (single-row settings table)

CREATE TABLE church_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name TEXT NOT NULL DEFAULT 'ChurchHub',
  description TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  pastor_name TEXT,
  service_times TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed the single settings row
INSERT INTO church_settings (id, name) VALUES (1, 'ChurchHub')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE church_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view church settings" ON church_settings
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can update church settings" ON church_settings
  FOR UPDATE TO authenticated USING (public.is_admin());

CREATE POLICY "Admins can insert church settings" ON church_settings
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());
