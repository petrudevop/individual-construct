
-- Harden user_roles: prevent privilege escalation by explicitly denying writes
-- from authenticated/anon roles. Only service_role (server functions using
-- supabaseAdmin) can mutate roles.

REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon;

-- Explicit deny-by-default policies for defense in depth (in addition to no GRANT).
CREATE POLICY "Deny role inserts from users"
  ON public.user_roles FOR INSERT
  TO authenticated, anon
  WITH CHECK (false);

CREATE POLICY "Deny role updates from users"
  ON public.user_roles FOR UPDATE
  TO authenticated, anon
  USING (false) WITH CHECK (false);

CREATE POLICY "Deny role deletes from users"
  ON public.user_roles FOR DELETE
  TO authenticated, anon
  USING (false);

-- Add a simple per-IP rate-limit table for the public lead form.
CREATE TABLE public.lead_rate_limit (
  ip_hash TEXT PRIMARY KEY,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.lead_rate_limit TO service_role;

ALTER TABLE public.lead_rate_limit ENABLE ROW LEVEL SECURITY;

-- No policies for anon/authenticated: only service_role (which bypasses RLS) can access.
