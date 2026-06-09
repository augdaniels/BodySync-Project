
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS avatar_url text;
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS notificacoes_ativas boolean NOT NULL DEFAULT true;

-- Public read for avatars bucket
CREATE POLICY "Public read avatars"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'avatars');

-- Authenticated users can upload their own avatar (file name starts with their uid)
CREATE POLICY "Users upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] IS NOT DISTINCT FROM (storage.foldername(name))[1]
  AND split_part(name, '.', 1) = auth.uid()::text
);

CREATE POLICY "Users update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars' AND split_part(name, '.', 1) = auth.uid()::text)
WITH CHECK (bucket_id = 'avatars' AND split_part(name, '.', 1) = auth.uid()::text);

CREATE POLICY "Users delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars' AND split_part(name, '.', 1) = auth.uid()::text);
