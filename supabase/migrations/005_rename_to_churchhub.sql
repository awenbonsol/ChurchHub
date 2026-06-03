-- Update default branding for existing deployments
UPDATE church_settings SET name = 'ChurchHub' WHERE name = 'ChurchCRM';
