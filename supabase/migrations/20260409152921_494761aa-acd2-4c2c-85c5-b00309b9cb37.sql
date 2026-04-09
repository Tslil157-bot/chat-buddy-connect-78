CREATE POLICY "Authenticated can read active businesses"
ON public.businesses
FOR SELECT
TO authenticated
USING (is_active = true);