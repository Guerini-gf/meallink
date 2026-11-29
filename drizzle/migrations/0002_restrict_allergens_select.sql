DROP POLICY IF EXISTS "Everyone can view allergens" ON public.allergens;
REVOKE SELECT ON public.allergens FROM anon;
CREATE POLICY "Registered users can view allergens" ON public.allergens
FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid()));