
-- Lock down lead_rate_limit: explicit deny for anon/authenticated.
-- Service role bypasses RLS and is what server functions use.
CREATE POLICY "Deny rate limit reads" ON public.lead_rate_limit
  FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "Deny rate limit inserts" ON public.lead_rate_limit
  FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "Deny rate limit updates" ON public.lead_rate_limit
  FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "Deny rate limit deletes" ON public.lead_rate_limit
  FOR DELETE TO anon, authenticated USING (false);

-- Revoke direct EXECUTE on the SECURITY DEFINER helper from API roles.
-- It is still callable from within RLS policies (which run as the policy
-- owner) and from service_role server code.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
