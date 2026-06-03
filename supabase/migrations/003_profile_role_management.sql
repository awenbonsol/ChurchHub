-- Allow admins to manage user roles from the app, and block privilege escalation

-- Admins can update any profile (e.g. change roles)
CREATE POLICY "Admins can update any profile" ON profiles
  FOR UPDATE TO authenticated USING (public.is_admin());

-- Prevent non-admins from changing a profile's role (e.g. self-promotion).
-- Regular users keep the existing "Users can update own profile" policy for
-- non-role fields, but any role change requires admin privileges.
CREATE OR REPLACE FUNCTION public.enforce_role_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can change a user role';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER enforce_role_change_trigger
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_role_change();
