insert into storage.buckets
  (id, name, public)
values
  ('muscle-icons', 'muscle-icons', true);

-- Allow anyone (including unauthenticated users) to read objects in the muscle-icons bucket
CREATE POLICY "Public can view muscle-icons" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'muscle-icons');

-- Allow authenticated users to upload their own objects to muscle-icons
CREATE POLICY "Authenticated users can upload muscle-icons" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'muscle-icons');

-- Allow authenticated users to update their own objects in muscle-icons
CREATE POLICY "Authenticated users can update muscle-icons" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'muscle-icons');

-- Allow authenticated users to delete their own objects in muscle-icons
CREATE POLICY "Authenticated users can delete muscle-icons" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'muscle-icons');