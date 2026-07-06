-- =====================================================================
--  Create the first admin user for 5 Point Pickleball Kiblawan.
--
--  EASIEST METHOD (recommended):
--    1. Configure .env.local (Supabase URL + anon + service role key)
--    2. Run supabase/schema.sql
--    3. Visit  http://localhost:3000/api/setup  once in your browser.
--       This creates:
--         email:    admin@5pointpickleball.com
--         password: Jason@11
--       (Change the password later in Admin → Admin Accounts.)
--
--  MANUAL METHOD (dashboard):
--    STEP 1: Supabase Dashboard → Authentication → Users → "Add user"
--            email: admin@5pointpickleball.com  password: Jason@11
--            Copy the generated User UID.
--    STEP 2: Replace the UID below and run this in the SQL Editor.
-- =====================================================================

insert into public.admins (user_id, email, full_name, role)
values (
  'PASTE-AUTH-USER-UID-HERE',              -- the auth.users id from Step 1
  'admin@5pointpickleball.com',            -- must match the user's email
  '5PPK Administrator',
  'super_admin'
)
on conflict (email) do update
  set user_id = excluded.user_id,
      role = excluded.role;
