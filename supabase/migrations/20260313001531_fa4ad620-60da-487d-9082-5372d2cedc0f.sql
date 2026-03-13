
-- Drop the overly permissive policy and replace with one that requires a valid business_id
DROP POLICY "Anyone can insert leads" ON public.leads;
CREATE POLICY "Anyone can insert leads for active businesses" ON public.leads FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.businesses WHERE id = business_id AND is_active = true));
