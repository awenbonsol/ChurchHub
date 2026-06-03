-- Let admins pre-assign an app role to a member by email.
-- When that person signs up, their account inherits the assigned role.

ALTER TABLE members
  ADD COLUMN assigned_role user_role NOT NULL DEFAULT 'member';

-- On signup, look up a matching member by email and inherit its assigned role.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  assigned user_role;
BEGIN
  SELECT m.assigned_role INTO assigned
  FROM public.members m
  WHERE m.email IS NOT NULL
    AND lower(m.email) = lower(NEW.email)
  ORDER BY m.updated_at DESC
  LIMIT 1;

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(assigned, 'member')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
