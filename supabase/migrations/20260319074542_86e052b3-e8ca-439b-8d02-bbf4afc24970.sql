
CREATE POLICY "Anon can read categories" ON public.business_categories FOR SELECT TO anon USING (true);
