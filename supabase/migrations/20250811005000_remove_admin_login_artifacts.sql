-- Remove admin-login related database artifacts
-- This migration drops any RLS policies referencing public.is_admin()
-- and removes the helper function itself.

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE polqual::text ILIKE '%is_admin%'
       OR polwithcheck::text ILIKE '%is_admin%'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END$$;

-- Drop the helper function used for admin gating (safe if never created)
DROP FUNCTION IF EXISTS public.is_admin();


