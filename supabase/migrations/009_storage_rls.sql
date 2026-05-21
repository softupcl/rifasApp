-- ============================================
-- MIGRATION 009: Storage RLS Policies
-- ============================================

-- Políticas para rifas-imagenes (público lectura, autenticados escritura)
create policy "Public read access for rifas-imagenes"
  on storage.objects for select
  using (bucket_id = 'rifas-imagenes');

create policy "Authenticated users can upload to rifas-imagenes"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'rifas-imagenes');

create policy "Owners can update in rifas-imagenes"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'rifas-imagenes' and owner = auth.uid());

create policy "Owners can delete from rifas-imagenes"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'rifas-imagenes' and owner = auth.uid());

-- Políticas para avatares (público lectura, autenticados escritura)
create policy "Public read access for avatares"
  on storage.objects for select
  using (bucket_id = 'avatares');

create policy "Authenticated users can upload to avatares"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatares');

create policy "Owners can update in avatares"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatares' and owner = auth.uid());

create policy "Owners can delete from avatares"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatares' and owner = auth.uid());

-- Políticas para comprobantes (solo admin y dueño ven, autenticados suben)
create policy "Owners and admins can view comprobantes"
  on storage.objects for select
  using (
    bucket_id = 'comprobantes'
    and (
      auth.role() = 'authenticated'
      or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
    )
  );

create policy "Authenticated users can upload comprobantes"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'comprobantes');

create policy "Owners can update comprobantes"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'comprobantes' and owner = auth.uid());

create policy "Owners can delete comprobantes"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'comprobantes' and owner = auth.uid());

-- Políticas para documentos (solo admin ve, autenticados suben)
create policy "Admins can view documentos"
  on storage.objects for select
  using (
    bucket_id = 'documentos'
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Authenticated users can upload documentos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'documentos');

create policy "Owners can update documentos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'documentos' and owner = auth.uid());

create policy "Owners can delete documentos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'documentos' and owner = auth.uid());
