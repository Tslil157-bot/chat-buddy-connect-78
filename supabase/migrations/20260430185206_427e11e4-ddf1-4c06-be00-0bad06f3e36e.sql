DROP POLICY IF EXISTS "Owners can upload their business logos" ON storage.objects;
DROP POLICY IF EXISTS "Owners can update their business logos" ON storage.objects;
DROP POLICY IF EXISTS "Owners can delete their business logos" ON storage.objects;

CREATE POLICY "Owners can upload logos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'logos' AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR EXISTS (
      SELECT 1 FROM public.businesses
      WHERE businesses.owner_id = auth.uid()
        AND businesses.id::text = (storage.foldername(name))[1]
    )
  )
);

CREATE POLICY "Owners can update logos"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'logos' AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR EXISTS (
      SELECT 1 FROM public.businesses
      WHERE businesses.owner_id = auth.uid()
        AND businesses.id::text = (storage.foldername(name))[1]
    )
  )
);

CREATE POLICY "Owners can delete logos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'logos' AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR EXISTS (
      SELECT 1 FROM public.businesses
      WHERE businesses.owner_id = auth.uid()
        AND businesses.id::text = (storage.foldername(name))[1]
    )
  )
);